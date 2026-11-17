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
import com.fpt.bom.shop.service.OrderHistoryService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderCommonServiceImplTest {

    @Mock
    private ShopOrderRepository orderRepository;
    @Mock
    private OrderItemRepository itemRepository;
    @Mock
    private ProductSkuRepository skuRepository;
    @Mock
    private EnrollmentService enrollmentService;
    @Mock
    private OrderHistoryService historyService;

    @InjectMocks
    private OrderCommonServiceImpl service;

    private ShopOrder order;

    @BeforeEach
    void setUp() {
        order = new ShopOrder();
        order.setId(UUID.randomUUID());
        order.setCustomerUsername("khachhang01");
    }

    @Test
    void customerCancelRestoresStockAndLogsHistory() {
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.UNPAID);
        ProductSku sku = sku(3);
        when(itemRepository.findByOrderIdOrderByCreatedDateAsc(order.getId()))
                .thenReturn(List.of(cardItem(sku.getId(), 2)));
        when(skuRepository.findAllByIdInForUpdate(Set.of(sku.getId()))).thenReturn(List.of(sku));

        service.cancel(order, OrderSource.CUSTOMER, null);

        assertThat(sku.getStockQty()).isEqualTo(5);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.CANCELLED);
        verify(historyService).logStateChange(order, OrderAction.CANCEL, OrderSource.CUSTOMER, OrderStatus.PENDING, null);
        verify(enrollmentService, never()).revokeByOrder(any());
    }

    @Test
    void cancellingPaidOrderRevokesEnrollments() {
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPaymentStatus(PaymentStatus.PAID);
        when(itemRepository.findByOrderIdOrderByCreatedDateAsc(order.getId())).thenReturn(List.of());

        service.cancel(order, OrderSource.ADMIN, "Hết hàng");

        assertThat(order.getStatus()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(order.getCancelReason()).isEqualTo("Hết hàng");
        verify(enrollmentService).revokeByOrder(order.getId());
    }

    @Test
    void markPaidGrantsEnrollmentForEachCourseLine() {
        UUID courseId = UUID.randomUUID();
        OrderItem courseLine = new OrderItem();
        courseLine.setItemType(OrderItemType.COURSE);
        courseLine.setCourseId(courseId);
        when(itemRepository.findByOrderIdOrderByCreatedDateAsc(order.getId()))
                .thenReturn(List.of(courseLine, cardItem(UUID.randomUUID(), 1)));

        service.markPaid(order);

        assertThat(order.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(order.getPaidAt()).isNotNull();
        verify(enrollmentService).grant(courseId, "khachhang01", order.getId());
    }

    private static ProductSku sku(int stock) {
        ProductSku sku = new ProductSku();
        sku.setId(UUID.randomUUID());
        sku.setStockQty(stock);
        return sku;
    }

    private static OrderItem cardItem(UUID skuId, int quantity) {
        OrderItem item = new OrderItem();
        item.setItemType(OrderItemType.CARD);
        item.setSkuId(skuId);
        item.setQuantity(quantity);
        return item;
    }
}
