package com.fpt.bom.shop.dto.course;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class CourseUpdateRequest extends CourseCreateRequest {

    @NotNull(message = "{common.id.notNull}")
    private UUID id;
}
