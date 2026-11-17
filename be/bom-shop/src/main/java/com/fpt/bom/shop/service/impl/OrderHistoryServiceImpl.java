package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.entity.OrderHistory;
import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.OrderAction;
import com.fpt.bom.shop.enums.OrderSource;
import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.bom.shop.repository.OrderHistoryRepository;
import com.fpt.bom.shop.service.OrderHistoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderHistoryServiceImpl implements OrderHistoryService {

    private static final int NOTE_MAX_LENGTH = 500;

    private final OrderHistoryRepository historyRepository;

    @Override
    @Transactional
    public void logStateChange(ShopOrder order, OrderAction action, OrderSource source, OrderStatus statusBefore,
            String note) {
        OrderHistory history = new OrderHistory();
        history.setOrderId(order.getId());
        history.setAction(action);
        history.setSource(source);
        history.setFromStatus(statusBefore);
        history.setToStatus(order.getStatus());
        if (StringUtils.hasText(note)) {
            String trimmed = note.trim();
            history.setNote(trimmed.length() > NOTE_MAX_LENGTH ? trimmed.substring(0, NOTE_MAX_LENGTH) : trimmed);
        }
        historyRepository.save(history);
        log.info("Order {} {}: {} -> {} ({})", order.getCode(), action, statusBefore, order.getStatus(), source);
    }
}
