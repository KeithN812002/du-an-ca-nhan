package com.fpt.bom.shop.dto.store;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class StoreCourseDetailResponse extends StoreCourseResponse {

    private String description;

    private List<StoreSectionResponse> sections;
}
