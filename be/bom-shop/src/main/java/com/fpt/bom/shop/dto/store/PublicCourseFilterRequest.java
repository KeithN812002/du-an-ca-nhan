package com.fpt.bom.shop.dto.store;

import com.fpt.bom.shop.enums.CourseLevel;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;
import java.util.Set;

@Data
@EqualsAndHashCode(callSuper = true)
public class PublicCourseFilterRequest extends PublicPagingBase {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdDate", "title", "price");

    private String keyword;

    private List<CourseLevel> level;

    private Boolean free;

    private Boolean featured;

    @Override
    protected Set<String> getAllowedSortFields() {
        return ALLOWED_SORT_FIELDS;
    }
}
