package com.fpt.bom.shop.dto.product;

import com.fpt.bom.shop.enums.CardRarity;
import com.fpt.bom.shop.enums.ProductType;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.core.common.dto.PagingBase;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;
import java.util.Set;
import java.util.UUID;

@Data
@EqualsAndHashCode(callSuper = true)
public class ProductFilterRequest extends PagingBase {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "code", "name", "productType", "cardNumber", "rarity", "status", "createdDate", "updatedDate");

    private String keyword;

    private ProductType productType;

    private UUID cardSetId;

    private List<CardRarity> rarity;

    private List<PublishStatus> status;

    @Override
    protected Set<String> getAllowedSortFields() {
        return ALLOWED_SORT_FIELDS;
    }
}
