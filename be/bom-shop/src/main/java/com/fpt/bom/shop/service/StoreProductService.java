package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.store.PublicProductFilterRequest;
import com.fpt.bom.shop.dto.store.StoreCardSetResponse;
import com.fpt.bom.shop.dto.store.StoreProductDetailResponse;
import com.fpt.bom.shop.dto.store.StoreProductResponse;
import com.fpt.core.common.dto.PageResult;

import java.util.List;
import java.util.UUID;

/** Anonymous storefront catalog of cards; never reads the current user. */
public interface StoreProductService {

    List<StoreCardSetResponse> cardSets();

    PageResult<StoreProductResponse> search(PublicProductFilterRequest filter);

    StoreProductDetailResponse view(UUID id);
}
