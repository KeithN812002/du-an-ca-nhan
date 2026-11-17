package com.fpt.bom.shop.dto.order;

import com.fpt.bom.shop.enums.OrderAction;
import com.fpt.bom.shop.enums.OrderSource;
import com.fpt.bom.shop.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderHistoryResponse {

    private OrderAction action;

    private OrderSource source;

    private OrderStatus fromStatus;

    private OrderStatus toStatus;

    private String note;

    private String createdBy;

    private LocalDateTime createdDate;
}
