package com.fpt.bom.shop.dto.course;

import com.fpt.bom.shop.enums.LessonType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LessonRequest {

    private UUID id;

    @NotBlank(message = "{shop.lesson.title.notBlank}")
    @Size(max = 255, message = "{shop.lesson.title.size}")
    private String title;

    @NotNull(message = "{shop.lesson.type.notNull}")
    private LessonType lessonType;

    @Size(max = 1000, message = "{shop.lesson.videoUrl.size}")
    private String videoUrl;

    private String content;

    @Min(value = 0, message = "{shop.lesson.duration.min}")
    private Integer durationMinutes;

    private Boolean isPreview;
}
