package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.entity.OrderItem;
import com.fpt.bom.shop.entity.ProductSku;
import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.OrderAction;
import com.fpt.bom.shop.enums.OrderItemType;
import com.fpt.bom.shop.enums.OrderSource;
import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.bom.shop.enums.PaymentStatus;
import com.fpt.bom.shop.repository.OrderItemRepository;
import com.fpt.bom.shop.repository.ProductSkuRepository;
import com.fpt.bom.shop.repository.ShopOrderRepository;
import com.fpt.bom.shop.service.EnrollmentService;
import com.fpt.bom.shop.service.OrderCommonService;
import com.fpt.bom.shop.service.OrderHistoryService;
import com.fpt.core.common.exception.BaseException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderCommonServiceImpl implements OrderCommonService {

    private final ShopOrderRepository orderRepository;
    private final OrderItemRepository itemRepository;
    private final ProductSkuRepository skuRepository;
    private final EnrollmentService enrollmentService;
    private final OrderHistoryService historyService;

    @Override
    @Transactional
    public ShopOrder lockOrder(UUID id) {
        return orderRepository.findByIdForUpdate(Objects.requireNonNull(id))
                .orElseThrow(() -> new BaseException("APP_DATA404"));
    }

    @Override
    @Transactional
    public void cancel(ShopOrder order, OrderSource source, String reason) {
        OrderStatus statusBefore = order.getStatus();
        boolean wasPaid = order.getPaymentStatus() == PaymentStatus.PAID;

        restoreStock(order);
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelReason(reason);
        orderRepository.save(order);

        if (wasPaid) {
            enrollmentService.revokeByOrder(order.getId());
        }
        historyService.logStateChange(order, OrderAction.CANCEL, source, statusBefore, reason);
    }

    @Override
    @Transactional
    public void markPaid(ShopOrder order) {
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setPaidAt(LocalDateTime.now());
        orderRepository.save(order);

        itemRepository.findByOrderIdOrderByCreatedDateAsc(order.getId()).stream()
                .filter(item -> item.getItemType() == OrderItemType.COURSE && item.getCourseId() != null)
                .forEach(item -> enrollmentService.grant(item.getCourseId(), order.getCustomerUsername(),
                        order.getId()));
    }

    /** Adds the ordered quantities back to their SKUs (BR-17); lines whose SKU was deleted are skipped. */
    private void restoreStock(ShopOrder order) {
        Map<UUID, Integer> quantityBySku = itemRepository.findByOrderIdOrderByCreatedDateAsc(order.getId()).stream()
                .filter(item -> item.getItemType() == OrderItemType.CARD && item.getSkuId() != null)
                .collect(Collectors.toMap(OrderItem::getSkuId, OrderItem::getQuantity, Integer::sum));
        if (quantityBySku.isEmpty()) {
            return;
        }
        List<ProductSku> skus = skuRepository.findAllByIdInForUpdate(quantityBySku.keySet());
        skus.forEach(sku -> sku.setStockQty(sku.getStockQty() + quantityBySku.get(sku.getId())));
        skuRepository.saveAll(skus);
    }
}
