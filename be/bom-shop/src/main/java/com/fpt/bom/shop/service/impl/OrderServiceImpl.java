package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.order.OrderCancelRequest;
import com.fpt.bom.shop.dto.order.OrderDetailResponse;
import com.fpt.bom.shop.dto.order.OrderFilterRequest;
import com.fpt.bom.shop.dto.order.OrderResponse;
import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.OrderAction;
import com.fpt.bom.shop.enums.OrderSource;
import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.bom.shop.enums.PaymentMethod;
import com.fpt.bom.shop.enums.PaymentStatus;
import com.fpt.bom.shop.repository.ShopOrderRepository;
import com.fpt.bom.shop.service.OrderCommonService;
import com.fpt.bom.shop.service.OrderHistoryService;
import com.fpt.bom.shop.service.OrderService;
import com.fpt.bom.shop.service.support.OrderAssembler;
import com.fpt.bom.shop.service.support.ShopSpecs;
import com.fpt.core.common.dto.PageResult;
import com.fpt.core.common.exception.BaseException;
import com.fpt.core.persistence.spec.SpecificationBuilder;
import com.fpt.core.persistence.util.PageableUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Objects;
import java.util.UUID;

import static com.fpt.core.persistence.spec.JpaFieldSpecifications.between;
import static com.fpt.core.persistence.spec.JpaFieldSpecifications.eq;
import static com.fpt.core.persistence.spec.JpaFieldSpecifications.in;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final ShopOrderRepository orderRepository;
    private final OrderCommonService orderCommonService;
    private final OrderHistoryService historyService;
    private final OrderAssembler orderAssembler;

    @Override
    @Transactional(readOnly = true)
    public PageResult<OrderResponse> search(OrderFilterRequest filter) {
        Pageable pageable = PageableUtils.pageable(filter);
        Page<ShopOrder> page = orderRepository.findAll(buildSearchSpec(filter), Objects.requireNonNull(pageable));
        return orderAssembler.toPage(page);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDetailResponse view(UUID id) {
        ShopOrder order = orderRepository.findById(Objects.requireNonNull(id))
                .orElseThrow(() -> new BaseException("APP_DATA404"));
        return orderAssembler.toDetail(order);
    }

    @Override
    @Transactional
    public void confirm(UUID id) {
        ShopOrder order = orderCommonService.lockOrder(id);
        if (order.getStatus() != OrderStatus.PENDING || order.getPaymentMethod() != PaymentMethod.COD) {
            throw new BaseException("shop.order.confirm.invalidStatus");
        }
        transition(order, OrderStatus.CONFIRMED, OrderAction.CONFIRM);
    }

    @Override
    @Transactional
    public void confirmPayment(UUID id) {
        ShopOrder order = orderCommonService.lockOrder(id);
        boolean openOrder = order.getStatus() == OrderStatus.PENDING || order.getStatus() == OrderStatus.CONFIRMED;
        if (!openOrder || order.getPaymentStatus() != PaymentStatus.UNPAID) {
            throw new BaseException("shop.order.payment.invalidStatus");
        }
        orderCommonService.markPaid(order);
        transition(order, Boolean.TRUE.equals(order.getHasPhysical()) ? OrderStatus.CONFIRMED : OrderStatus.COMPLETED,
                OrderAction.CONFIRM_PAYMENT);
    }

    @Override
    @Transactional
    public void ship(UUID id) {
        ShopOrder order = orderCommonService.lockOrder(id);
        if (order.getStatus() != OrderStatus.CONFIRMED || !Boolean.TRUE.equals(order.getHasPhysical())) {
            throw new BaseException("shop.order.ship.invalidStatus");
        }
        transition(order, OrderStatus.SHIPPING, OrderAction.SHIP);
    }

    @Override
    @Transactional
    public void complete(UUID id) {
        ShopOrder order = orderCommonService.lockOrder(id);
        if (order.getStatus() != OrderStatus.SHIPPING) {
            throw new BaseException("shop.order.complete.invalidStatus");
        }
        if (order.getPaymentStatus() == PaymentStatus.UNPAID) {
            orderCommonService.markPaid(order);
        }
        transition(order, OrderStatus.COMPLETED, OrderAction.COMPLETE);
    }

    @Override
    @Transactional
    public void cancel(OrderCancelRequest request) {
        ShopOrder order = orderCommonService.lockOrder(request.getId());
        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new BaseException("shop.order.cancel.invalidStatus");
        }
        orderCommonService.cancel(order, OrderSource.ADMIN, request.getReason().trim());
    }

    /** Moves the order to {@code target} and records the step; the guard must already have passed. */
    private void transition(ShopOrder order, OrderStatus target, OrderAction action) {
        OrderStatus statusBefore = order.getStatus();
        order.setStatus(target);
        orderRepository.save(order);
        historyService.logStateChange(order, action, OrderSource.ADMIN, statusBefore, null);
    }

    private Specification<ShopOrder> buildSearchSpec(OrderFilterRequest filter) {
        SpecificationBuilder<ShopOrder> builder = new SpecificationBuilder<>();
        builder.and(ShopSpecs.keyword(filter.getKeyword(), "code", "receiverName", "phone", "customerUsername"));
        builder.and(in("status", filter.getStatus()));
        builder.and(in("paymentStatus", filter.getPaymentStatus()));
        builder.and(eq("paymentMethod", filter.getPaymentMethod()));
        builder.and(between("createdDate", filter.getCreatedDateFrom(), filter.getCreatedDateTo()));
        return builder.build();
    }
}
