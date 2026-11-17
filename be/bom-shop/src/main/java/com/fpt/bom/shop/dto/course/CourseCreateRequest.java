package com.fpt.bom.shop.dto.course;

import com.fpt.bom.shop.enums.CourseLevel;
import com.fpt.bom.shop.enums.PublishStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CourseCreateRequest {

    @NotBlank(message = "{shop.course.title.notBlank}")
    @Size(max = 255, message = "{shop.course.title.size}")
    private String title;

    @NotBlank(message = "{shop.course.slug.notBlank}")
    @Size(max = 150, message = "{shop.course.slug.size}")
    @Pattern(regexp = "^[a-z0-9-]*$", message = "{shop.course.slug.pattern}")
    private String slug;

    @Size(max = 500, message = "{shop.course.summary.size}")
    private String summary;

    private String description;

    @NotNull(message = "{shop.course.level.notNull}")
    private CourseLevel level;

    @NotNull(message = "{shop.course.price.notNull}")
    @DecimalMin(value = "0", message = "{shop.course.price.min}")
    private BigDecimal price;

    private BigDecimal listPrice;

    @Size(max = 1000, message = "{shop.course.thumbnailUrl.size}")
    private String thumbnailUrl;

    @Size(max = 200, message = "{shop.course.instructorName.size}")
    private String instructorName;

    private Boolean isFeatured;

    @NotNull(message = "{status.notNull}")
    private PublishStatus status;

    @Valid
    private List<SectionRequest> sections;
}
