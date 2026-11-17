package com.fpt.bom.shop.dto.order;

import com.fpt.bom.shop.enums.OrderItemType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderItemResponse {

    private UUID id;

    private OrderItemType itemType;

    private UUID skuId;

    private UUID courseId;

    private String itemName;

    private String itemDetail;

    private String imageUrl;

    private BigDecimal unitPrice;

    private Integer quantity;

    private BigDecimal lineTotal;
}
