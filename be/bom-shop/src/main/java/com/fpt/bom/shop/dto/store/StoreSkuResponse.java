package com.fpt.bom.shop.dto.store;

import com.fpt.bom.shop.enums.CardCondition;
import com.fpt.bom.shop.enums.CardLanguage;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class StoreSkuResponse {

    private UUID id;

    private CardCondition cardCondition;

    private CardLanguage language;

    private BigDecimal price;

    /** Capped at the public display limit so exact stock is never exposed. */
    private int stockQty;

    private boolean inStock;
}
