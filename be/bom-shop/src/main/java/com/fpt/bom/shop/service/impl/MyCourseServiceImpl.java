package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.my.CourseLearnResponse;
import com.fpt.bom.shop.dto.my.EnrollmentStatusResponse;
import com.fpt.bom.shop.dto.my.LessonCompleteRequest;
import com.fpt.bom.shop.dto.my.MyCourseResponse;
import com.fpt.bom.shop.dto.my.ProgressResponse;
import com.fpt.bom.shop.dto.store.StoreCourseDetailResponse;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.entity.CourseLesson;
import com.fpt.bom.shop.entity.Enrollment;
import com.fpt.bom.shop.entity.LessonProgress;
import com.fpt.bom.shop.enums.EnrollmentStatus;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.repository.CourseLessonRepository;
import com.fpt.bom.shop.repository.CourseRepository;
import com.fpt.bom.shop.repository.EnrollmentRepository;
import com.fpt.bom.shop.repository.LessonProgressRepository;
import com.fpt.bom.shop.service.EnrollmentService;
import com.fpt.bom.shop.service.MyCourseService;
import com.fpt.bom.shop.service.support.CourseAssembler;
import com.fpt.core.common.exception.BaseException;
import com.fpt.core.security.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MyCourseServiceImpl implements MyCourseService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final CourseLessonRepository lessonRepository;
    private final LessonProgressRepository progressRepository;
    private final EnrollmentService enrollmentService;
    private final CourseAssembler courseAssembler;

    @Override
    @Transactional(readOnly = true)
    public List<MyCourseResponse> list() {
        List<Enrollment> enrollments = enrollmentRepository.findByUsernameAndStatusOrderByEnrolledAtDesc(
                SecurityUtils.getCurrentUsername(), EnrollmentStatus.ACTIVE);
        if (enrollments.isEmpty()) {
            return List.of();
        }
        List<UUID> courseIds = enrollments.stream().map(Enrollment::getCourseId).toList();
        Map<UUID, Course> courses = courseRepository.findAllById(courseIds).stream()
                .collect(Collectors.toMap(Course::getId, Function.identity()));
        Map<UUID, CourseAssembler.CourseStats> stats = courseAssembler.stats(courseIds);
        Map<UUID, Long> completed = progressRepository
                .countByEnrollmentIds(enrollments.stream().map(Enrollment::getId).toList()).stream()
                .collect(Collectors.toMap(LessonProgressRepository.EnrollmentCountView::getEnrollmentId,
                        LessonProgressRepository.EnrollmentCountView::getCompletedCount, (a, b) -> a));

        return enrollments.stream()
                .filter(enrollment -> courses.containsKey(enrollment.getCourseId()))
                .map(enrollment -> {
                    Course course = courses.get(enrollment.getCourseId());
                    long lessonCount = stats.getOrDefault(course.getId(), CourseAssembler.CourseStats.EMPTY)
                            .lessonCount();
                    long done = completed.getOrDefault(enrollment.getId(), 0L);
                    return new MyCourseResponse(course.getId(), course.getTitle(), course.getSlug(),
                            course.getThumbnailUrl(), course.getInstructorName(), lessonCount, done,
                            CourseAssembler.percent(done, lessonCount), enrollment.getEnrolledAt());
                })
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CourseLearnResponse learn(UUID courseId) {
        Enrollment enrollment = requireActiveEnrollment(courseId);
        Course course = courseRepository.findById(Objects.requireNonNull(courseId))
                .orElseThrow(() -> new BaseException("APP_DATA404"));
        StoreCourseDetailResponse detail = courseAssembler.toStoreDetail(course, true);
        List<UUID> completedIds = progressRepository.findByEnrollmentId(enrollment.getId()).stream()
                .map(LessonProgress::getLessonId).toList();
        return new CourseLearnResponse(detail, completedIds,
                CourseAssembler.percent(completedIds.size(), detail.getLessonCount()));
    }

    @Override
    @Transactional
    public ProgressResponse completeLesson(LessonCompleteRequest request) {
        CourseLesson lesson = lessonRepository.findById(Objects.requireNonNull(request.getLessonId()))
                .orElseThrow(() -> new BaseException("APP_DATA404"));
        Enrollment enrollment = requireActiveEnrollment(lesson.getCourseId());

        var existing = progressRepository.findByEnrollmentIdAndLessonId(enrollment.getId(), lesson.getId());
        if (Boolean.TRUE.equals(request.getCompleted())) {
            if (existing.isEmpty()) {
                LessonProgress progress = new LessonProgress();
                progress.setEnrollmentId(enrollment.getId());
                progress.setLessonId(lesson.getId());
                progress.setCompletedAt(LocalDateTime.now());
                progressRepository.save(progress);
            }
        } else {
            existing.ifPresent(progressRepository::delete);
        }

        long completed = progressRepository.countByEnrollmentId(enrollment.getId());
        long lessonCount = lessonRepository.countByCourseId(lesson.getCourseId());
        return new ProgressResponse(completed, lessonCount, CourseAssembler.percent(completed, lessonCount));
    }

    @Override
    @Transactional
    public void enrollFree(UUID courseId) {
        String username = SecurityUtils.getCurrentUsername();
        if (enrollmentRepository.existsByCourseIdAndUsernameAndStatus(courseId, username,
                EnrollmentStatus.ACTIVE)) {
            return;
        }
        Course course = courseRepository.findById(Objects.requireNonNull(courseId))
                .filter(found -> found.getStatus() == PublishStatus.PUBLISHED)
                .orElseThrow(() -> new BaseException("APP_DATA404"));
        if (course.getPrice().compareTo(BigDecimal.ZERO) != 0) {
            throw new BaseException("shop.course.notFree");
        }
        enrollmentService.grant(course.getId(), username, null);
    }

    @Override
    @Transactional(readOnly = true)
    public EnrollmentStatusResponse status(UUID courseId) {
        return new EnrollmentStatusResponse(enrollmentRepository.existsByCourseIdAndUsernameAndStatus(courseId,
                SecurityUtils.getCurrentUsername(), EnrollmentStatus.ACTIVE));
    }

    private Enrollment requireActiveEnrollment(UUID courseId) {
        return enrollmentRepository.findByCourseIdAndUsernameAndStatus(courseId, SecurityUtils.getCurrentUsername(),
                EnrollmentStatus.ACTIVE).orElseThrow(() -> new BaseException("shop.enrollment.required"));
    }
}
