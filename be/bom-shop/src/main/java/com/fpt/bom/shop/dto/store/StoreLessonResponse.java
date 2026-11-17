package com.fpt.bom.shop.dto.store;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fpt.bom.shop.enums.LessonType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class StoreLessonResponse {

    private UUID id;

    private String title;

    private LessonType lessonType;

    private Integer durationMinutes;

    private Boolean isPreview;

    /** Only filled for preview lessons or when the caller is enrolled. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private String videoUrl;

    /** Only filled for preview lessons or when the caller is enrolled. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private String content;
}
