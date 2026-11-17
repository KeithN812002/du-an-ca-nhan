package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.store.PublicCourseFilterRequest;
import com.fpt.bom.shop.dto.store.StoreCourseDetailResponse;
import com.fpt.bom.shop.dto.store.StoreCourseResponse;
import com.fpt.core.common.dto.PageResult;

/** Anonymous storefront catalog of courses; never reads the current user. */
public interface StoreCourseService {

    PageResult<StoreCourseResponse> search(PublicCourseFilterRequest filter);

    /** Course by id or slug with lesson content only for preview lessons. */
    StoreCourseDetailResponse view(String idOrSlug);
}
