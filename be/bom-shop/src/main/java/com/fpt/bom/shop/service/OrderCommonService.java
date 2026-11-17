package com.fpt.bom.shop.service;

import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.OrderSource;

import java.util.UUID;

/** Transition logic shared by the admin and customer order flows. */
public interface OrderCommonService {

    /** Loads the order with a row lock; throws APP_DATA404 when it does not exist. */
    ShopOrder lockOrder(UUID id);

    /** Cancels the order: restores stock, revokes enrollments when it was paid, records the history row. */
    void cancel(ShopOrder order, OrderSource source, String reason);

    /** Marks the order paid now and enrolls the customer in every course on it. */
    void markPaid(ShopOrder order);
}
