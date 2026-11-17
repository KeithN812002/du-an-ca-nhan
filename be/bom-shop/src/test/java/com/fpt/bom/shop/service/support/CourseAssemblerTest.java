package com.fpt.bom.shop.service.support;

import com.fpt.bom.shop.dto.store.StoreCourseDetailResponse;
import com.fpt.bom.shop.dto.store.StoreLessonResponse;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.entity.CourseLesson;
import com.fpt.bom.shop.entity.CourseSection;
import com.fpt.bom.shop.enums.LessonType;
import com.fpt.bom.shop.repository.CourseLessonRepository;
import com.fpt.bom.shop.repository.CourseSectionRepository;
import com.fpt.bom.shop.testsupport.ShopTestSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseAssemblerTest {

    @Mock
    private CourseLessonRepository lessonRepository;
    @Mock
    private CourseSectionRepository sectionRepository;

    private CourseAssembler assembler;
    private Course course;

    @BeforeEach
    void setUp() {
        assembler = new CourseAssembler(lessonRepository, sectionRepository, ShopTestSupport.modelMapper());
        course = new Course();
        course.setId(UUID.randomUUID());
        course.setTitle("Nhập môn");
    }

    /** One section with a preview lesson and a paid lesson, 10 minutes each. */
    private void stubCurriculum() {
        CourseSection section = new CourseSection();
        section.setId(UUID.randomUUID());
        section.setTitle("Chương 1");
        when(sectionRepository.findByCourseIdOrderBySortOrderAsc(course.getId())).thenReturn(List.of(section));
        when(lessonRepository.findByCourseIdOrderBySortOrderAsc(course.getId())).thenReturn(List.of(
                lesson(section.getId(), true, "https://video/preview"),
                lesson(section.getId(), false, "https://video/paid")));
    }

    @Test
    void publicDetailHidesContentOfNonPreviewLessons() {
        stubCurriculum();
        List<StoreLessonResponse> lessons = lessons(assembler.toStoreDetail(course, false));

        assertThat(lessons.get(0).getVideoUrl()).isEqualTo("https://video/preview");
        assertThat(lessons.get(1).getVideoUrl()).isNull();
        assertThat(lessons.get(1).getContent()).isNull();
    }

    @Test
    void enrolledDetailShowsAllContent() {
        stubCurriculum();
        StoreCourseDetailResponse detail = assembler.toStoreDetail(course, true);

        assertThat(lessons(detail).get(1).getVideoUrl()).isEqualTo("https://video/paid");
        assertThat(detail.getLessonCount()).isEqualTo(2);
        assertThat(detail.getTotalMinutes()).isEqualTo(20);
    }

    @Test
    void percentRoundsAndHandlesEmptyCourse() {
        assertThat(CourseAssembler.percent(1, 4)).isEqualTo(25);
        assertThat(CourseAssembler.percent(1, 3)).isEqualTo(33);
        assertThat(CourseAssembler.percent(0, 0)).isZero();
    }

    private static List<StoreLessonResponse> lessons(StoreCourseDetailResponse detail) {
        return detail.getSections().getFirst().getLessons();
    }

    private static CourseLesson lesson(UUID sectionId, boolean preview, String videoUrl) {
        CourseLesson lesson = new CourseLesson();
        lesson.setId(UUID.randomUUID());
        lesson.setSectionId(sectionId);
        lesson.setTitle("Bài");
        lesson.setLessonType(LessonType.VIDEO);
        lesson.setVideoUrl(videoUrl);
        lesson.setContent("Ghi chú");
        lesson.setDurationMinutes(10);
        lesson.setIsPreview(preview);
        return lesson;
    }
}
