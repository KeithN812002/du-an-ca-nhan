package com.fpt.bom.shop.dto.product;

import com.fpt.bom.shop.enums.CardRarity;
import com.fpt.bom.shop.enums.ProductType;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.enums.SealedType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductCreateRequest {

    @NotNull(message = "{shop.product.type.notNull}")
    private ProductType productType;

    private UUID cardSetId;

    @NotBlank(message = "{shop.product.name.notBlank}")
    @Size(max = 255, message = "{shop.product.name.size}")
    private String name;

    @Size(max = 20, message = "{shop.product.cardNumber.size}")
    private String cardNumber;

    private CardRarity rarity;

    private SealedType sealedType;

    @Size(max = 1000, message = "{shop.product.imageUrl.size}")
    private String imageUrl;

    private String description;

    private Boolean isFeatured;

    @NotNull(message = "{status.notNull}")
    private PublishStatus status;

    @NotEmpty(message = "{shop.sku.notEmpty}")
    @Valid
    private List<SkuRequest> skus;
}
