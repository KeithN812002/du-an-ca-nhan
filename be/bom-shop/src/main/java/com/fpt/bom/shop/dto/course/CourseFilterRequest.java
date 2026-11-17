package com.fpt.bom.shop.dto.course;

import com.fpt.bom.shop.enums.CourseLevel;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.core.common.dto.PagingBase;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;
import java.util.Set;

@Data
@EqualsAndHashCode(callSuper = true)
public class CourseFilterRequest extends PagingBase {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "code", "title", "level", "price", "status", "createdDate", "updatedDate");

    private String keyword;

    private List<CourseLevel> level;

    private List<PublishStatus> status;

    @Override
    protected Set<String> getAllowedSortFields() {
        return ALLOWED_SORT_FIELDS;
    }
}
