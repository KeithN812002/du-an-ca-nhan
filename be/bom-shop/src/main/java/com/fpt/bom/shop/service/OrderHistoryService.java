package com.fpt.bom.shop.service;

import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.OrderAction;
import com.fpt.bom.shop.enums.OrderSource;
import com.fpt.bom.shop.enums.OrderStatus;

public interface OrderHistoryService {

    /** Appends a history row; {@code to_status} is the order's current status, the actor is the audited user. */
    void logStateChange(ShopOrder order, OrderAction action, OrderSource source, OrderStatus statusBefore, String note);
}
