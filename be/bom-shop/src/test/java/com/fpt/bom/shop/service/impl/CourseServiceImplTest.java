package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.course.CourseCreateRequest;
import com.fpt.bom.shop.dto.course.LessonRequest;
import com.fpt.bom.shop.dto.course.SectionRequest;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.enums.LessonType;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.repository.CourseLessonRepository;
import com.fpt.bom.shop.repository.CourseRepository;
import com.fpt.bom.shop.repository.CourseSectionRepository;
import com.fpt.bom.shop.repository.EnrollmentRepository;
import com.fpt.bom.shop.service.support.CourseAssembler;
import com.fpt.bom.shop.testsupport.ShopTestSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.fpt.bom.shop.testsupport.ShopTestSupport.assertErrorCode;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseServiceImplTest {

    @Mock
    private CourseRepository courseRepository;
    @Mock
    private CourseSectionRepository sectionRepository;
    @Mock
    private CourseLessonRepository lessonRepository;
    @Mock
    private EnrollmentRepository enrollmentRepository;
    @Mock
    private CourseAssembler courseAssembler;

    private CourseServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new CourseServiceImpl(courseRepository, sectionRepository, lessonRepository, enrollmentRepository,
                courseAssembler, ShopTestSupport.modelMapper());
    }

    @Test
    void publishingCourseWithoutLessonsIsRejected() {
        CourseCreateRequest request = course("nhap-mon", PublishStatus.PUBLISHED);

        assertErrorCode("shop.course.publish.noLesson", () -> service.create(request));
        verify(courseRepository, never()).save(any());
    }

    @Test
    void videoLessonRequiresHttpUrl() {
        CourseCreateRequest request = course("nhap-mon", PublishStatus.DRAFT);
        request.setSections(List.of(section(new LessonRequest(null, "Bài 1", LessonType.VIDEO, "  ", null, 5, false))));

        assertErrorCode("shop.lesson.video.required", () -> service.create(request));
    }

    @Test
    void duplicateSlugIsRejectedAfterNormalizing() {
        when(courseRepository.existsBySlug("nhap-mon")).thenReturn(true);

        assertErrorCode("shop.course.slug.existed", () -> service.create(course(" Nhap-Mon ", PublishStatus.DRAFT)));
        verify(courseRepository, never()).save(any());
    }

    @Test
    void listPriceBelowPriceIsRejected() {
        CourseCreateRequest request = course("nhap-mon", PublishStatus.DRAFT);
        request.setListPrice(BigDecimal.valueOf(50_000));

        assertErrorCode("shop.course.listPrice.invalid", () -> service.create(request));
    }

    @Test
    void publishedCourseCannotBeDeleted() {
        Course course = new Course();
        course.setId(UUID.randomUUID());
        course.setStatus(PublishStatus.PUBLISHED);
        when(courseRepository.findById(course.getId())).thenReturn(Optional.of(course));

        assertErrorCode("shop.delete.onlyDraft", () -> service.delete(course.getId()));
        verify(courseRepository, never()).delete(any(Course.class));
    }

    private static CourseCreateRequest course(String slug, PublishStatus status) {
        CourseCreateRequest request = new CourseCreateRequest();
        request.setTitle("Nhập môn TCG");
        request.setSlug(slug);
        request.setPrice(BigDecimal.valueOf(100_000));
        request.setStatus(status);
        request.setSections(List.of());
        return request;
    }

    private static SectionRequest section(LessonRequest... lessons) {
        return new SectionRequest(null, "Chương 1", List.of(lessons));
    }
}
