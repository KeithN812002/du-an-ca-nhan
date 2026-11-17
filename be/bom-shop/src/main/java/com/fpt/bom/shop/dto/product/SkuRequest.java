package com.fpt.bom.shop.dto.product;

import com.fpt.bom.shop.enums.CardCondition;
import com.fpt.bom.shop.enums.CardLanguage;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SkuRequest {

    private UUID id;

    @NotNull(message = "{shop.sku.condition.notNull}")
    private CardCondition cardCondition;

    @NotNull(message = "{shop.sku.language.notNull}")
    private CardLanguage language;

    @NotNull(message = "{shop.sku.price.notNull}")
    @DecimalMin(value = "0", message = "{shop.sku.price.min}")
    private BigDecimal price;

    @NotNull(message = "{shop.sku.stockQty.notNull}")
    @Min(value = 0, message = "{shop.sku.stockQty.min}")
    private Integer stockQty;
}
