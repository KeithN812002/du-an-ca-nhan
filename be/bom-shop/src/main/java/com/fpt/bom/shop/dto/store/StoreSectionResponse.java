package com.fpt.bom.shop.dto.store;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class StoreSectionResponse {

    private UUID id;

    private String title;

    private List<StoreLessonResponse> lessons;
}
