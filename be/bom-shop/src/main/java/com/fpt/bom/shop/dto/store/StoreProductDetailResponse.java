package com.fpt.bom.shop.dto.store;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class StoreProductDetailResponse extends StoreProductResponse {

    private String description;

    private String cardSetCode;

    private List<StoreSkuResponse> skus;
}
