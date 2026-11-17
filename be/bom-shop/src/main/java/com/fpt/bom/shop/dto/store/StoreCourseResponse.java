package com.fpt.bom.shop.dto.store;

import com.fpt.bom.shop.enums.CourseLevel;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@NoArgsConstructor
public class StoreCourseResponse {

    private UUID id;

    private String code;

    private String title;

    private String slug;

    private String summary;

    private CourseLevel level;

    private BigDecimal price;

    private BigDecimal listPrice;

    private String thumbnailUrl;

    private String instructorName;

    private long lessonCount;

    private long totalMinutes;
}
