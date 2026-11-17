package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.product.ProductCreateRequest;
import com.fpt.bom.shop.dto.product.ProductDetailResponse;
import com.fpt.bom.shop.dto.product.ProductFilterRequest;
import com.fpt.bom.shop.dto.product.ProductResponse;
import com.fpt.bom.shop.dto.product.ProductUpdateRequest;
import com.fpt.core.common.dto.PageResult;

import java.util.UUID;

public interface ProductService {

    PageResult<ProductResponse> search(ProductFilterRequest filter);

    ProductDetailResponse view(UUID id);

    void create(ProductCreateRequest request);

    void update(ProductUpdateRequest request);

    void delete(UUID id);
}
