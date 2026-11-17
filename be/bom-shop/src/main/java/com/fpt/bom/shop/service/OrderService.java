package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.order.OrderCancelRequest;
import com.fpt.bom.shop.dto.order.OrderDetailResponse;
import com.fpt.bom.shop.dto.order.OrderFilterRequest;
import com.fpt.bom.shop.dto.order.OrderResponse;
import com.fpt.core.common.dto.PageResult;

import java.util.UUID;

/** Back-office order management. */
public interface OrderService {

    PageResult<OrderResponse> search(OrderFilterRequest filter);

    OrderDetailResponse view(UUID id);

    void confirm(UUID id);

    void confirmPayment(UUID id);

    void ship(UUID id);

    void complete(UUID id);

    void cancel(OrderCancelRequest request);
}
