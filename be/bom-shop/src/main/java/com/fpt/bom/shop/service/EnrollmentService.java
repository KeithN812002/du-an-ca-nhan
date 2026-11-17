package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.enrollment.EnrollmentFilterRequest;
import com.fpt.bom.shop.dto.enrollment.EnrollmentResponse;
import com.fpt.core.common.dto.PageResult;

import java.util.UUID;

public interface EnrollmentService {

    PageResult<EnrollmentResponse> search(EnrollmentFilterRequest filter);

    /** Creates an ACTIVE enrollment, or reactivates a REVOKED one; an ACTIVE one is left untouched. */
    void grant(UUID courseId, String username, UUID orderId);

    /** Sets every ACTIVE enrollment created by the order to REVOKED. */
    void revokeByOrder(UUID orderId);
}
