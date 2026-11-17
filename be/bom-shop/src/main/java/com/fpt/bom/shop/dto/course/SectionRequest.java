package com.fpt.bom.shop.dto.course;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SectionRequest {

    private UUID id;

    @NotBlank(message = "{shop.section.title.notBlank}")
    @Size(max = 255, message = "{shop.section.title.size}")
    private String title;

    @Valid
    private List<LessonRequest> lessons;
}
