package com.fpt.bom.shop.dto.order;

import com.fpt.bom.shop.enums.OrderItemType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CheckoutItemRequest {

    @NotNull(message = "{shop.order.item.type.notNull}")
    private OrderItemType itemType;

    private UUID skuId;

    private UUID courseId;

    @NotNull(message = "{shop.order.item.quantity.notNull}")
    @Min(value = 1, message = "{shop.order.item.quantity.range}")
    @Max(value = 99, message = "{shop.order.item.quantity.range}")
    private Integer quantity;
}
