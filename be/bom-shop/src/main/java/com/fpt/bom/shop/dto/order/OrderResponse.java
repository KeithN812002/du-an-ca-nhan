package com.fpt.bom.shop.dto.order;

import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.bom.shop.enums.PaymentMethod;
import com.fpt.bom.shop.enums.PaymentStatus;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
public class OrderResponse {

    private UUID id;

    private String code;

    private String customerUsername;

    private String receiverName;

    private String phone;

    private PaymentMethod paymentMethod;

    private PaymentStatus paymentStatus;

    private OrderStatus status;

    private BigDecimal total;

    private long itemCount;

    private LocalDateTime createdDate;
}
