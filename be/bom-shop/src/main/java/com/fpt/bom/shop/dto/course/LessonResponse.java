package com.fpt.bom.shop.dto.course;

import com.fpt.bom.shop.enums.LessonType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LessonResponse {

    private UUID id;

    private String title;

    private LessonType lessonType;

    private String videoUrl;

    private String content;

    private Integer durationMinutes;

    private Boolean isPreview;
}
