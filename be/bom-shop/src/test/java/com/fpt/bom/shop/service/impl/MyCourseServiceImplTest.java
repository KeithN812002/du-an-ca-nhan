package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.my.LessonCompleteRequest;
import com.fpt.bom.shop.dto.my.ProgressResponse;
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
import com.fpt.bom.shop.service.support.CourseAssembler;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static com.fpt.bom.shop.testsupport.ShopTestSupport.assertErrorCode;
import static com.fpt.bom.shop.testsupport.ShopTestSupport.loginAs;
import static com.fpt.bom.shop.testsupport.ShopTestSupport.logout;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MyCourseServiceImplTest {

    private static final String CUSTOMER = "khachhang01";

    @Mock
    private EnrollmentRepository enrollmentRepository;
    @Mock
    private CourseRepository courseRepository;
    @Mock
    private CourseLessonRepository lessonRepository;
    @Mock
    private LessonProgressRepository progressRepository;
    @Mock
    private EnrollmentService enrollmentService;
    @Mock
    private CourseAssembler courseAssembler;

    @InjectMocks
    private MyCourseServiceImpl service;

    @BeforeEach
    void setUp() {
        loginAs(CUSTOMER);
    }

    @AfterEach
    void tearDown() {
        logout();
    }

    @Test
    void learningWithoutEnrollmentIsRejected() {
        UUID courseId = UUID.randomUUID();
        when(enrollmentRepository.findByCourseIdAndUsernameAndStatus(courseId, CUSTOMER, EnrollmentStatus.ACTIVE))
                .thenReturn(Optional.empty());

        assertErrorCode("shop.enrollment.required", () -> service.learn(courseId));
    }

    @Test
    void completingLessonRecordsProgressAndReturnsPercent() {
        CourseLesson lesson = lesson();
        Enrollment enrollment = stubEnrollment(lesson.getCourseId());
        when(progressRepository.findByEnrollmentIdAndLessonId(enrollment.getId(), lesson.getId()))
                .thenReturn(Optional.empty());
        when(progressRepository.countByEnrollmentId(enrollment.getId())).thenReturn(2L);
        when(lessonRepository.countByCourseId(lesson.getCourseId())).thenReturn(4L);

        ProgressResponse progress = service.completeLesson(new LessonCompleteRequest(lesson.getId(), true));

        verify(progressRepository).save(any(LessonProgress.class));
        assertThat(progress.getProgressPercent()).isEqualTo(50);
    }

    @Test
    void uncompletingLessonDeletesProgress() {
        CourseLesson lesson = lesson();
        Enrollment enrollment = stubEnrollment(lesson.getCourseId());
        LessonProgress existing = new LessonProgress();
        when(progressRepository.findByEnrollmentIdAndLessonId(enrollment.getId(), lesson.getId()))
                .thenReturn(Optional.of(existing));
        when(progressRepository.countByEnrollmentId(enrollment.getId())).thenReturn(1L);
        when(lessonRepository.countByCourseId(lesson.getCourseId())).thenReturn(4L);

        ProgressResponse progress = service.completeLesson(new LessonCompleteRequest(lesson.getId(), false));

        verify(progressRepository).delete(existing);
        assertThat(progress.getProgressPercent()).isEqualTo(25);
    }

    @Test
    void enrollFreeGrantsOnceAndSecondCallIsNoOp() {
        Course course = course(BigDecimal.ZERO);
        when(courseRepository.findById(course.getId())).thenReturn(Optional.of(course));
        when(enrollmentRepository.existsByCourseIdAndUsernameAndStatus(course.getId(), CUSTOMER,
                EnrollmentStatus.ACTIVE)).thenReturn(false, true);

        service.enrollFree(course.getId());
        service.enrollFree(course.getId());

        verify(enrollmentService).grant(course.getId(), CUSTOMER, null);
    }

    @Test
    void enrollFreeRejectsPaidCourse() {
        Course course = course(BigDecimal.valueOf(100_000));
        when(courseRepository.findById(course.getId())).thenReturn(Optional.of(course));

        assertErrorCode("shop.course.notFree", () -> service.enrollFree(course.getId()));
        verify(enrollmentService, never()).grant(any(), any(), any());
    }

    private Enrollment stubEnrollment(UUID courseId) {
        Enrollment enrollment = new Enrollment();
        enrollment.setId(UUID.randomUUID());
        enrollment.setCourseId(courseId);
        when(enrollmentRepository.findByCourseIdAndUsernameAndStatus(courseId, CUSTOMER, EnrollmentStatus.ACTIVE))
                .thenReturn(Optional.of(enrollment));
        return enrollment;
    }

    private CourseLesson lesson() {
        CourseLesson lesson = new CourseLesson();
        lesson.setId(UUID.randomUUID());
        lesson.setCourseId(UUID.randomUUID());
        when(lessonRepository.findById(lesson.getId())).thenReturn(Optional.of(lesson));
        return lesson;
    }

    private static Course course(BigDecimal price) {
        Course course = new Course();
        course.setId(UUID.randomUUID());
        course.setStatus(PublishStatus.PUBLISHED);
        course.setPrice(price);
        return course;
    }
}
