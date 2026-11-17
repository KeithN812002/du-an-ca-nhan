package com.fpt.bom.shop.dto.course;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class CourseDetailResponse extends CourseResponse {

    private String summary;

    private String description;

    private List<SectionResponse> sections;
}
