package com.fpt.bom.shop.dto.product;

import com.fpt.bom.shop.enums.CardRarity;
import com.fpt.bom.shop.enums.ProductType;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.enums.SealedType;
import com.fpt.core.common.dto.AuditableResponse;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class ProductResponse extends AuditableResponse {

    private UUID id;

    private String code;

    private ProductType productType;

    private UUID cardSetId;

    private String cardSetName;

    private String name;

    private String cardNumber;

    private CardRarity rarity;

    private SealedType sealedType;

    private String imageUrl;

    private Boolean isFeatured;

    private PublishStatus status;

    private BigDecimal minPrice;

    private long totalStock;
}
