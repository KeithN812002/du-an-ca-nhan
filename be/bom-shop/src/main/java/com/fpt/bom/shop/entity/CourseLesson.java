package com.fpt.bom.shop.entity;

import com.fpt.bom.shop.enums.LessonType;
import com.fpt.core.persistence.entity.EntityBase;
import jakarta.persistence.*;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@EqualsAndHashCode(callSuper = false, onlyExplicitlyIncluded = true)
@Entity
@Table(name = "shp_course_lesson")
public class CourseLesson extends EntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    @EqualsAndHashCode.Include
    private UUID id;

    @Column(name = "section_id", nullable = false)
    private UUID sectionId;

    @Column(name = "course_id", nullable = false)
    private UUID courseId;

    @Column(name = "title", length = 255, nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "lesson_type", length = 10, nullable = false)
    private LessonType lessonType;

    @Column(name = "video_url", length = 1000)
    private String videoUrl;

    @Column(name = "content", columnDefinition = "text")
    private String content;

    @Column(name = "duration_minutes", nullable = false)
    private Integer durationMinutes = 0;

    @Column(name = "is_preview", nullable = false)
    private Boolean isPreview = Boolean.FALSE;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;
}
