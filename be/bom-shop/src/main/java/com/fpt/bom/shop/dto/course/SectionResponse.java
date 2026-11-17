package com.fpt.bom.shop.dto.course;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SectionResponse {

    private UUID id;

    private String title;

    private List<LessonResponse> lessons;
}
