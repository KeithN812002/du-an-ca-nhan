package com.fpt.bom.shop.dto.course;

import com.fpt.bom.shop.enums.CourseLevel;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.core.common.dto.AuditableResponse;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class CourseResponse extends AuditableResponse {

    private UUID id;

    private String code;

    private String title;

    private String slug;

    private CourseLevel level;

    private BigDecimal price;

    private BigDecimal listPrice;

    private String thumbnailUrl;

    private String instructorName;

    private Boolean isFeatured;

    private PublishStatus status;

    private long lessonCount;

    private long totalMinutes;

    private long enrollmentCount;
}
