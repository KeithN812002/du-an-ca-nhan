package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.order.CheckoutRequest;
import com.fpt.bom.shop.dto.order.MyOrderFilterRequest;
import com.fpt.bom.shop.dto.order.OrderResponse;
import com.fpt.bom.shop.dto.order.StoreOrderDetailResponse;
import com.fpt.core.common.dto.PageResult;

import java.util.UUID;

/** Customer-side ordering; the customer is always the authenticated username. */
public interface MyOrderService {

    StoreOrderDetailResponse create(CheckoutRequest request);

    PageResult<OrderResponse> search(MyOrderFilterRequest filter);

    StoreOrderDetailResponse view(UUID id);

    void cancel(UUID id);
}
