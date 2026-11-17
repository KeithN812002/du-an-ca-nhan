package com.fpt.bom.shop.dto.store;

import com.fpt.bom.shop.enums.CardCondition;
import com.fpt.bom.shop.enums.CardLanguage;
import com.fpt.bom.shop.enums.CardRarity;
import com.fpt.bom.shop.enums.ProductType;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Data
@EqualsAndHashCode(callSuper = true)
public class PublicProductFilterRequest extends PublicPagingBase {

    public static final String SORT_MIN_PRICE = "minPrice";

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdDate", "name", SORT_MIN_PRICE);

    private String keyword;

    private ProductType productType;

    private UUID cardSetId;

    private List<CardRarity> rarity;

    private List<CardCondition> cardCondition;

    private List<CardLanguage> language;

    private BigDecimal priceFrom;

    private BigDecimal priceTo;

    private Boolean inStock;

    private Boolean featured;

    @Override
    protected Set<String> getAllowedSortFields() {
        return ALLOWED_SORT_FIELDS;
    }
}
