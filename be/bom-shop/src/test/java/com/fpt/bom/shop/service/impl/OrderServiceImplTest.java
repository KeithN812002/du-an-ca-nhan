package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.order.OrderCancelRequest;
import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.OrderAction;
import com.fpt.bom.shop.enums.OrderSource;
import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.bom.shop.enums.PaymentMethod;
import com.fpt.bom.shop.enums.PaymentStatus;
import com.fpt.bom.shop.repository.ShopOrderRepository;
import com.fpt.bom.shop.service.OrderCommonService;
import com.fpt.bom.shop.service.OrderHistoryService;
import com.fpt.bom.shop.service.support.OrderAssembler;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.UUID;

import static com.fpt.bom.shop.testsupport.ShopTestSupport.assertErrorCode;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {

    @Mock
    private ShopOrderRepository orderRepository;
    @Mock
    private OrderCommonService orderCommonService;
    @Mock
    private OrderHistoryService historyService;
    @Mock
    private OrderAssembler orderAssembler;

    @InjectMocks
    private OrderServiceImpl service;

    @Test
    void confirmingPaymentOfCourseOnlyOrderCompletesIt() {
        ShopOrder order = order(PaymentMethod.BANK_TRANSFER, false);
        stubPayment(order);

        service.confirmPayment(order.getId());

        verify(orderCommonService).markPaid(order);
        assertThat(order.getStatus()).isEqualTo(OrderStatus.COMPLETED);
        assertThat(order.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
        verify(historyService).logStateChange(order, OrderAction.CONFIRM_PAYMENT, OrderSource.ADMIN,
                OrderStatus.PENDING, null);
    }

    @Test
    void codOrderGoesThroughConfirmShipCompleteAndIsPaidAtTheEnd() {
        ShopOrder order = order(PaymentMethod.COD, true);
        stubPayment(order);

        service.confirm(order.getId());
        assertThat(order.getStatus()).isEqualTo(OrderStatus.CONFIRMED);
        service.ship(order.getId());
        assertThat(order.getStatus()).isEqualTo(OrderStatus.SHIPPING);
        verify(orderCommonService, never()).markPaid(any());

        service.complete(order.getId());

        assertThat(order.getStatus()).isEqualTo(OrderStatus.COMPLETED);
        assertThat(order.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
        verify(orderCommonService, times(1)).markPaid(order);
    }

    @Test
    void confirmRejectsNonCodOrder() {
        ShopOrder order = order(PaymentMethod.BANK_TRANSFER, true);
        when(orderCommonService.lockOrder(order.getId())).thenReturn(order);

        assertErrorCode("shop.order.confirm.invalidStatus", () -> service.confirm(order.getId()));
    }

    @Test
    void shipRequiresConfirmedOrder() {
        ShopOrder order = order(PaymentMethod.COD, true);
        when(orderCommonService.lockOrder(order.getId())).thenReturn(order);

        assertErrorCode("shop.order.ship.invalidStatus", () -> service.ship(order.getId()));
    }

    @Test
    void adminCancelsConfirmedPaidOrderWithTrimmedReason() {
        ShopOrder order = order(PaymentMethod.BANK_TRANSFER, true);
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPaymentStatus(PaymentStatus.PAID);
        when(orderCommonService.lockOrder(order.getId())).thenReturn(order);

        service.cancel(new OrderCancelRequest(order.getId(), "  Hết hàng  "));

        verify(orderCommonService).cancel(order, OrderSource.ADMIN, "Hết hàng");
    }

    @Test
    void adminCannotCancelShippingOrder() {
        ShopOrder order = order(PaymentMethod.COD, true);
        order.setStatus(OrderStatus.SHIPPING);
        when(orderCommonService.lockOrder(order.getId())).thenReturn(order);

        assertErrorCode("shop.order.cancel.invalidStatus",
                () -> service.cancel(new OrderCancelRequest(order.getId(), "Lý do")));
    }

    /** Locks return the same order and {@code markPaid} flips its payment status like the real service. */
    private void stubPayment(ShopOrder order) {
        when(orderCommonService.lockOrder(order.getId())).thenReturn(order);
        doAnswer(invocation -> {
            invocation.<ShopOrder>getArgument(0).setPaymentStatus(PaymentStatus.PAID);
            return null;
        }).when(orderCommonService).markPaid(any());
    }

    private static ShopOrder order(PaymentMethod method, boolean hasPhysical) {
        ShopOrder order = new ShopOrder();
        order.setId(UUID.randomUUID());
        order.setStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.UNPAID);
        order.setPaymentMethod(method);
        order.setHasPhysical(hasPhysical);
        return order;
    }
}
