package com.fpt.bom.shop.dto.product;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class ProductDetailResponse extends ProductResponse {

    private String description;

    private List<SkuResponse> skus;
}
