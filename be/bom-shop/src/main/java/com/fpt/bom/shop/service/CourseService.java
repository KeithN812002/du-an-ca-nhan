package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.course.CourseCreateRequest;
import com.fpt.bom.shop.dto.course.CourseDetailResponse;
import com.fpt.bom.shop.dto.course.CourseFilterRequest;
import com.fpt.bom.shop.dto.course.CourseResponse;
import com.fpt.bom.shop.dto.course.CourseUpdateRequest;
import com.fpt.core.common.dto.PageResult;

import java.util.UUID;

public interface CourseService {

    PageResult<CourseResponse> search(CourseFilterRequest filter);

    CourseDetailResponse view(UUID id);

    void create(CourseCreateRequest request);

    void update(CourseUpdateRequest request);

    void delete(UUID id);
}
