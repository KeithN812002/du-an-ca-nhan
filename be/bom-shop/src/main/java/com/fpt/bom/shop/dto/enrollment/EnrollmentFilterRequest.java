package com.fpt.bom.shop.dto.enrollment;

import com.fpt.bom.shop.enums.EnrollmentStatus;
import com.fpt.core.common.dto.PagingBase;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@Data
@EqualsAndHashCode(callSuper = true)
public class EnrollmentFilterRequest extends PagingBase {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "username", "status", "enrolledAt", "createdDate");

    private String keyword;

    private UUID courseId;

    private List<EnrollmentStatus> status;

    @Override
    protected Set<String> getAllowedSortFields() {
        return ALLOWED_SORT_FIELDS;
    }
}
