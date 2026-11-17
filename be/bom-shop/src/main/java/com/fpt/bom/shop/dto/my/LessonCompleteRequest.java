package com.fpt.bom.shop.dto.my;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LessonCompleteRequest {

    @NotNull(message = "{shop.lesson.id.notNull}")
    private UUID lessonId;

    @NotNull(message = "{shop.lesson.completed.notNull}")
    private Boolean completed;
}
