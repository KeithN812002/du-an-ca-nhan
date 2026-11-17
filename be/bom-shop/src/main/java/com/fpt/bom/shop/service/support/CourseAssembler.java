package com.fpt.bom.shop.service.support;

import com.fpt.bom.shop.dto.store.StoreCourseDetailResponse;
import com.fpt.bom.shop.dto.store.StoreCourseResponse;
import com.fpt.bom.shop.dto.store.StoreLessonResponse;
import com.fpt.bom.shop.dto.store.StoreSectionResponse;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.entity.CourseLesson;
import com.fpt.bom.shop.entity.CourseSection;
import com.fpt.bom.shop.repository.CourseLessonRepository;
import com.fpt.bom.shop.repository.CourseSectionRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

/** Builds storefront course views and course statistics shared by the public and customer services. */
@Component
@RequiredArgsConstructor
public class CourseAssembler {

    public record CourseStats(long lessonCount, long totalMinutes) {
        public static final CourseStats EMPTY = new CourseStats(0, 0);
    }

    private final CourseLessonRepository lessonRepository;
    private final CourseSectionRepository sectionRepository;
    private final ModelMapper modelMapper;

    /** Progress as a whole-number percentage of completed lessons; 0 when the course has no lessons. */
    public static int percent(long completed, long total) {
        return total <= 0 ? 0 : (int) Math.round(completed * 100.0 / total);
    }

    public Map<UUID, CourseStats> stats(Collection<UUID> courseIds) {
        if (courseIds.isEmpty()) {
            return Map.of();
        }
        return lessonRepository.findStatsByCourseIds(courseIds).stream()
                .collect(Collectors.toMap(CourseLessonRepository.CourseStatsView::getCourseId,
                        view -> new CourseStats(view.getLessonCount(), view.getTotalMinutes()), (a, b) -> a));
    }

    public StoreCourseResponse toStoreCourse(Course course, CourseStats stats) {
        StoreCourseResponse response = modelMapper.map(course, StoreCourseResponse.class);
        response.setLessonCount(stats.lessonCount());
        response.setTotalMinutes(stats.totalMinutes());
        return response;
    }

    public List<StoreCourseResponse> toStoreCourses(List<Course> courses) {
        Map<UUID, CourseStats> stats = stats(courses.stream().map(Course::getId).toList());
        return courses.stream()
                .map(course -> toStoreCourse(course, stats.getOrDefault(course.getId(), CourseStats.EMPTY)))
                .toList();
    }

    /**
     * Course with its curriculum. Lesson video/content is included only for preview lessons unless
     * {@code fullContent} is set (enrolled learner).
     */
    public StoreCourseDetailResponse toStoreDetail(Course course, boolean fullContent) {
        List<CourseSection> sections = sectionRepository.findByCourseIdOrderBySortOrderAsc(course.getId());
        List<CourseLesson> lessons = lessonRepository.findByCourseIdOrderBySortOrderAsc(course.getId());
        Map<UUID, List<CourseLesson>> lessonsBySection = lessons.stream()
                .collect(Collectors.groupingBy(CourseLesson::getSectionId));

        StoreCourseDetailResponse response = modelMapper.map(course, StoreCourseDetailResponse.class);
        response.setLessonCount(lessons.size());
        response.setTotalMinutes(lessons.stream().mapToLong(l -> l.getDurationMinutes() == null ? 0 : l.getDurationMinutes()).sum());
        response.setSections(sections.stream()
                .map(section -> new StoreSectionResponse(section.getId(), section.getTitle(),
                        lessonsBySection.getOrDefault(section.getId(), List.of()).stream()
                                .map(lesson -> toStoreLesson(lesson, fullContent))
                                .toList()))
                .toList());
        return response;
    }

    private static StoreLessonResponse toStoreLesson(CourseLesson lesson, boolean fullContent) {
        boolean visible = fullContent || Boolean.TRUE.equals(lesson.getIsPreview());
        return new StoreLessonResponse(lesson.getId(), lesson.getTitle(), lesson.getLessonType(),
                lesson.getDurationMinutes(), lesson.getIsPreview(),
                visible ? lesson.getVideoUrl() : null,
                visible ? lesson.getContent() : null);
    }
}
