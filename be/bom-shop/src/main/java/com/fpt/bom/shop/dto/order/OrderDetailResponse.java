package com.fpt.bom.shop.dto.order;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class OrderDetailResponse extends OrderResponse {

    private String email;

    private String shippingAddress;

    private String note;

    private LocalDateTime paidAt;

    private Boolean hasPhysical;

    private BigDecimal subtotal;

    private BigDecimal shippingFee;

    private String cancelReason;

    private List<OrderItemResponse> items;

    private List<OrderHistoryResponse> histories;
}
