package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.course.CourseCreateRequest;
import com.fpt.bom.shop.dto.course.CourseDetailResponse;
import com.fpt.bom.shop.dto.course.CourseFilterRequest;
import com.fpt.bom.shop.dto.course.CourseResponse;
import com.fpt.bom.shop.dto.course.CourseUpdateRequest;
import com.fpt.bom.shop.dto.course.LessonRequest;
import com.fpt.bom.shop.dto.course.LessonResponse;
import com.fpt.bom.shop.dto.course.SectionRequest;
import com.fpt.bom.shop.dto.course.SectionResponse;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.entity.CourseLesson;
import com.fpt.bom.shop.entity.CourseSection;
import com.fpt.bom.shop.enums.LessonType;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.repository.CourseLessonRepository;
import com.fpt.bom.shop.repository.CourseRepository;
import com.fpt.bom.shop.repository.CourseSectionRepository;
import com.fpt.bom.shop.repository.EnrollmentRepository;
import com.fpt.bom.shop.service.CourseService;
import com.fpt.bom.shop.service.support.CourseAssembler;
import com.fpt.bom.shop.service.support.ShopSpecs;
import com.fpt.core.common.dto.PageResult;
import com.fpt.core.common.exception.BaseException;
import com.fpt.core.persistence.spec.SpecificationBuilder;
import com.fpt.core.persistence.util.PageableUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.fpt.core.persistence.spec.JpaFieldSpecifications.in;

@Slf4j
@Service
@RequiredArgsConstructor
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final CourseSectionRepository sectionRepository;
    private final CourseLessonRepository lessonRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CourseAssembler courseAssembler;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public PageResult<CourseResponse> search(CourseFilterRequest filter) {
        Pageable pageable = PageableUtils.pageable(filter);
        Page<Course> page = courseRepository.findAll(buildSearchSpec(filter), Objects.requireNonNull(pageable));
        List<UUID> ids = page.getContent().stream().map(Course::getId).toList();
        Map<UUID, CourseAssembler.CourseStats> stats = courseAssembler.stats(ids);
        Map<UUID, Long> enrollments = enrollmentCounts(ids);
        return PageableUtils.toPageResult(page, course -> toResponse(course,
                stats.getOrDefault(course.getId(), CourseAssembler.CourseStats.EMPTY),
                enrollments.getOrDefault(course.getId(), 0L)));
    }

    @Override
    @Transactional(readOnly = true)
    public CourseDetailResponse view(UUID id) {
        Course course = findOrThrow(id);
        List<CourseSection> sections = sectionRepository.findByCourseIdOrderBySortOrderAsc(course.getId());
        List<CourseLesson> lessons = lessonRepository.findByCourseIdOrderBySortOrderAsc(course.getId());
        Map<UUID, List<CourseLesson>> lessonsBySection = lessons.stream()
                .collect(Collectors.groupingBy(CourseLesson::getSectionId));

        CourseDetailResponse response = modelMapper.map(course, CourseDetailResponse.class);
        response.setLessonCount(lessons.size());
        response.setTotalMinutes(lessons.stream().mapToLong(l -> l.getDurationMinutes() == null ? 0 : l.getDurationMinutes()).sum());
        response.setEnrollmentCount(enrollmentCounts(List.of(course.getId())).getOrDefault(course.getId(), 0L));
        response.setSections(sections.stream()
                .map(section -> new SectionResponse(section.getId(), section.getTitle(),
                        lessonsBySection.getOrDefault(section.getId(), List.of()).stream()
                                .map(lesson -> modelMapper.map(lesson, LessonResponse.class))
                                .toList()))
                .toList());
        return response;
    }

    @Override
    @Transactional
    public void create(CourseCreateRequest request) {
        normalize(request);
        if (courseRepository.existsBySlug(request.getSlug())) {
            throw new BaseException("shop.course.slug.existed");
        }
        validate(request);

        Course course = modelMapper.map(request, Course.class);
        course.setId(null);
        course.setCode(String.format("CRS-%06d", courseRepository.getNextSequenceId()));
        courseRepository.save(course);

        syncCurriculum(course.getId(), request.getSections(), List.of(), List.of());
        log.info("Created course: id={}, code={}", course.getId(), course.getCode());
    }

    @Override
    @Transactional
    public void update(CourseUpdateRequest request) {
        normalize(request);
        Course course = findOrThrow(request.getId());
        if (courseRepository.existsBySlugAndIdNot(request.getSlug(), course.getId())) {
            throw new BaseException("shop.course.slug.existed");
        }
        validate(request);

        modelMapper.map(request, course);
        courseRepository.save(course);

        syncCurriculum(course.getId(), request.getSections(),
                sectionRepository.findByCourseIdOrderBySortOrderAsc(course.getId()),
                lessonRepository.findByCourseIdOrderBySortOrderAsc(course.getId()));
        log.info("Updated course: id={}, code={}", course.getId(), course.getCode());
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        Course course = findOrThrow(id);
        if (course.getStatus() != PublishStatus.DRAFT) {
            throw new BaseException("shop.delete.onlyDraft");
        }
        // Lessons and sections go with the course through the database cascade.
        courseRepository.delete(course);
        log.info("Deleted course: id={}, code={}", course.getId(), course.getCode());
    }

    private Course findOrThrow(UUID id) {
        return courseRepository.findById(Objects.requireNonNull(id))
                .orElseThrow(() -> new BaseException("APP_DATA404"));
    }

    private void normalize(CourseCreateRequest request) {
        request.setTitle(request.getTitle().trim());
        request.setSlug(request.getSlug().trim().toLowerCase(Locale.ROOT));
        if (request.getIsFeatured() == null) {
            request.setIsFeatured(Boolean.FALSE);
        }
        if (request.getSections() == null) {
            request.setSections(List.of());
        }
        request.getSections().forEach(section -> {
            section.setTitle(section.getTitle().trim());
            if (section.getLessons() == null) {
                section.setLessons(List.of());
            }
            section.getLessons().forEach(lesson -> {
                lesson.setTitle(lesson.getTitle().trim());
                if (lesson.getDurationMinutes() == null) {
                    lesson.setDurationMinutes(0);
                }
                if (lesson.getIsPreview() == null) {
                    lesson.setIsPreview(Boolean.FALSE);
                }
            });
        });
    }

    private void validate(CourseCreateRequest request) {
        if (request.getListPrice() != null && request.getListPrice().compareTo(request.getPrice()) < 0) {
            throw new BaseException("shop.course.listPrice.invalid");
        }
        long lessonCount = 0;
        for (SectionRequest section : request.getSections()) {
            for (LessonRequest lesson : section.getLessons()) {
                lessonCount++;
                if (lesson.getLessonType() == LessonType.VIDEO && !isHttpUrl(lesson.getVideoUrl())) {
                    throw new BaseException("shop.lesson.video.required");
                }
                if (lesson.getLessonType() == LessonType.TEXT && !StringUtils.hasText(lesson.getContent())) {
                    throw new BaseException("shop.lesson.content.required");
                }
            }
        }
        if (request.getStatus() == PublishStatus.PUBLISHED && lessonCount == 0) {
            throw new BaseException("shop.course.publish.noLesson");
        }
    }

    private static boolean isHttpUrl(String value) {
        if (!StringUtils.hasText(value)) {
            return false;
        }
        try {
            URI uri = new URI(value.trim());
            String scheme = uri.getScheme();
            return ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme))
                    && StringUtils.hasText(uri.getHost());
        } catch (URISyntaxException e) {
            return false;
        }
    }

    /**
     * Replaces the curriculum by id: present id = update, missing/unknown id = new, absent from request = delete.
     * Array order becomes {@code sort_order}. A lesson id found anywhere in the course can move between sections.
     */
    private void syncCurriculum(UUID courseId, List<SectionRequest> requests, List<CourseSection> existingSections,
            List<CourseLesson> existingLessons) {
        Map<UUID, CourseSection> sectionById = existingSections.stream()
                .collect(Collectors.toMap(CourseSection::getId, Function.identity()));
        Map<UUID, CourseLesson> lessonById = existingLessons.stream()
                .collect(Collectors.toMap(CourseLesson::getId, Function.identity()));

        Set<UUID> keptSections = requests.stream().map(SectionRequest::getId)
                .filter(sectionById::containsKey).collect(Collectors.toSet());
        Set<UUID> keptLessons = requests.stream().flatMap(section -> section.getLessons().stream())
                .map(LessonRequest::getId).filter(lessonById::containsKey).collect(Collectors.toSet());

        // Drop removed lessons first; removed sections go last so lessons moved out of them are re-parented first.
        List<CourseLesson> removedLessons = existingLessons.stream()
                .filter(lesson -> !keptLessons.contains(lesson.getId())).toList();
        if (!removedLessons.isEmpty()) {
            lessonRepository.deleteAll(removedLessons);
            lessonRepository.flush();
        }

        for (int s = 0; s < requests.size(); s++) {
            SectionRequest sectionRequest = requests.get(s);
            CourseSection section = sectionRequest.getId() != null ? sectionById.get(sectionRequest.getId()) : null;
            if (section == null) {
                section = new CourseSection();
                section.setCourseId(courseId);
            }
            section.setTitle(sectionRequest.getTitle());
            section.setSortOrder(s);
            section = sectionRepository.save(section);

            List<LessonRequest> lessonRequests = new ArrayList<>(sectionRequest.getLessons());
            for (int l = 0; l < lessonRequests.size(); l++) {
                LessonRequest lessonRequest = lessonRequests.get(l);
                CourseLesson lesson = lessonRequest.getId() != null ? lessonById.get(lessonRequest.getId()) : null;
                if (lesson == null) {
                    lesson = new CourseLesson();
                    lesson.setCourseId(courseId);
                }
                lesson.setSectionId(section.getId());
                lesson.setTitle(lessonRequest.getTitle());
                lesson.setLessonType(lessonRequest.getLessonType());
                lesson.setVideoUrl(StringUtils.hasText(lessonRequest.getVideoUrl()) ? lessonRequest.getVideoUrl().trim() : null);
                lesson.setContent(lessonRequest.getContent());
                lesson.setDurationMinutes(lessonRequest.getDurationMinutes());
                lesson.setIsPreview(lessonRequest.getIsPreview());
                lesson.setSortOrder(l);
                lessonRepository.save(lesson);
            }
        }
        lessonRepository.flush();

        List<CourseSection> removedSections = existingSections.stream()
                .filter(section -> !keptSections.contains(section.getId())).toList();
        if (!removedSections.isEmpty()) {
            sectionRepository.deleteAll(removedSections);
        }
    }

    private Specification<Course> buildSearchSpec(CourseFilterRequest filter) {
        SpecificationBuilder<Course> builder = new SpecificationBuilder<>();
        builder.and(ShopSpecs.keyword(filter.getKeyword(), "code", "title"));
        builder.and(in("level", filter.getLevel()));
        builder.and(in("status", filter.getStatus()));
        return builder.build();
    }

    private Map<UUID, Long> enrollmentCounts(List<UUID> courseIds) {
        if (courseIds.isEmpty()) {
            return Map.of();
        }
        return enrollmentRepository.countActiveByCourseIds(courseIds).stream()
                .collect(Collectors.toMap(EnrollmentRepository.CourseCountView::getCourseId,
                        EnrollmentRepository.CourseCountView::getEnrollmentCount, (a, b) -> a));
    }

    private CourseResponse toResponse(Course course, CourseAssembler.CourseStats stats, long enrollmentCount) {
        CourseResponse response = modelMapper.map(course, CourseResponse.class);
        response.setLessonCount(stats.lessonCount());
        response.setTotalMinutes(stats.totalMinutes());
        response.setEnrollmentCount(enrollmentCount);
        return response;
    }
}
