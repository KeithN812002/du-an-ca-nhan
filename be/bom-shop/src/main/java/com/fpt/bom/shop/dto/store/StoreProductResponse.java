package com.fpt.bom.shop.dto.store;

import com.fpt.bom.shop.enums.CardRarity;
import com.fpt.bom.shop.enums.ProductType;
import com.fpt.bom.shop.enums.SealedType;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@NoArgsConstructor
public class StoreProductResponse {

    private UUID id;

    private String code;

    private ProductType productType;

    private String name;

    private String cardNumber;

    private CardRarity rarity;

    private SealedType sealedType;

    private String imageUrl;

    private String cardSetName;

    private BigDecimal minPrice;

    private boolean inStock;
}
