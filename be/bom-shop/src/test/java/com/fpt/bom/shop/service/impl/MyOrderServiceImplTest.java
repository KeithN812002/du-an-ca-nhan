package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.config.ShopProperties;
import com.fpt.bom.shop.dto.order.CheckoutItemRequest;
import com.fpt.bom.shop.dto.order.CheckoutRequest;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.entity.Enrollment;
import com.fpt.bom.shop.entity.OrderItem;
import com.fpt.bom.shop.entity.Product;
import com.fpt.bom.shop.entity.ProductSku;
import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.CardCondition;
import com.fpt.bom.shop.enums.CardLanguage;
import com.fpt.bom.shop.enums.EnrollmentStatus;
import com.fpt.bom.shop.enums.OrderItemType;
import com.fpt.bom.shop.enums.OrderSource;
import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.bom.shop.enums.PaymentMethod;
import com.fpt.bom.shop.enums.PaymentStatus;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.repository.CourseRepository;
import com.fpt.bom.shop.repository.EnrollmentRepository;
import com.fpt.bom.shop.repository.OrderItemRepository;
import com.fpt.bom.shop.repository.ProductRepository;
import com.fpt.bom.shop.repository.ProductSkuRepository;
import com.fpt.bom.shop.repository.ShopOrderRepository;
import com.fpt.bom.shop.service.OrderCommonService;
import com.fpt.bom.shop.service.OrderHistoryService;
import com.fpt.bom.shop.service.support.OrderAssembler;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.fpt.bom.shop.testsupport.ShopTestSupport.assertErrorCode;
import static com.fpt.bom.shop.testsupport.ShopTestSupport.loginAs;
import static com.fpt.bom.shop.testsupport.ShopTestSupport.logout;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MyOrderServiceImplTest {

    private static final String CUSTOMER = "khachhang01";

    @Mock
    private ShopOrderRepository orderRepository;
    @Mock
    private OrderItemRepository itemRepository;
    @Mock
    private ProductSkuRepository skuRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private CourseRepository courseRepository;
    @Mock
    private EnrollmentRepository enrollmentRepository;
    @Mock
    private OrderCommonService orderCommonService;
    @Mock
    private OrderHistoryService historyService;
    @Mock
    private OrderAssembler orderAssembler;

    private MyOrderServiceImpl service;

    @BeforeEach
    void setUp() {
        ShopProperties properties = new ShopProperties();
        properties.setShippingFee(BigDecimal.valueOf(30_000));
        service = new MyOrderServiceImpl(orderRepository, itemRepository, skuRepository, productRepository,
                courseRepository, enrollmentRepository, orderCommonService, historyService, orderAssembler,
                properties);
        loginAs(CUSTOMER);
    }

    @AfterEach
    void tearDown() {
        logout();
    }

    @Test
    void orderingMoreThanStockFailsWithoutSavingAnything() {
        ProductSku sku = stubCard(2, BigDecimal.valueOf(100_000));

        assertErrorCode("shop.order.stock.insufficient",
                () -> service.create(checkout(PaymentMethod.COD, "Hà Nội", card(sku.getId(), 3))));

        assertThat(sku.getStockQty()).isEqualTo(2);
        verify(orderRepository, never()).save(any());
        verify(skuRepository, never()).saveAll(anyList());
    }

    @Test
    void orderDecrementsStockAndSnapshotsUnitPrice() {
        ProductSku sku = stubCard(5, BigDecimal.valueOf(100_000));
        when(orderRepository.getNextSequenceId()).thenReturn(7L);

        service.create(checkout(PaymentMethod.COD, " Hà Nội ", card(sku.getId(), 2)));
        // A later price change on the SKU must not touch the saved line.
        sku.setPrice(BigDecimal.valueOf(120_000));

        assertThat(sku.getStockQty()).isEqualTo(3);
        ArgumentCaptor<List<OrderItem>> items = itemsCaptor();
        verify(itemRepository).saveAll(items.capture());
        OrderItem line = items.getValue().getFirst();
        assertThat(line.getUnitPrice()).isEqualByComparingTo("100000");
        assertThat(line.getLineTotal()).isEqualByComparingTo("200000");

        ArgumentCaptor<ShopOrder> order = ArgumentCaptor.forClass(ShopOrder.class);
        verify(orderRepository).save(order.capture());
        assertThat(order.getValue().getCode()).isEqualTo("PKA-000007");
        assertThat(order.getValue().getShippingAddress()).isEqualTo("Hà Nội");
        assertThat(order.getValue().getTotal()).isEqualByComparingTo("230000");
        assertThat(order.getValue().getStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(order.getValue().getPaymentStatus()).isEqualTo(PaymentStatus.UNPAID);
    }

    @Test
    void codIsNotAllowedForCourseOnlyCart() {
        assertErrorCode("shop.order.cod.notAllowed",
                () -> service.create(checkout(PaymentMethod.COD, null, course(UUID.randomUUID()))));
    }

    @Test
    void cartWithCardsRequiresShippingAddress() {
        assertErrorCode("shop.order.address.required",
                () -> service.create(checkout(PaymentMethod.BANK_TRANSFER, "  ", card(UUID.randomUUID(), 1))));
    }

    @Test
    void alreadyEnrolledCourseCannotBeOrderedAgain() {
        Course course = new Course();
        course.setId(UUID.randomUUID());
        course.setTitle("Nhập môn");
        course.setStatus(PublishStatus.PUBLISHED);
        course.setPrice(BigDecimal.valueOf(100_000));
        when(courseRepository.findAllById(anyCollection())).thenReturn(List.of(course));
        Enrollment enrollment = new Enrollment();
        enrollment.setCourseId(course.getId());
        when(enrollmentRepository.findByUsernameAndCourseIdInAndStatus(eq(CUSTOMER), anyCollection(),
                eq(EnrollmentStatus.ACTIVE))).thenReturn(List.of(enrollment));

        assertErrorCode("shop.order.course.alreadyEnrolled",
                () -> service.create(checkout(PaymentMethod.BANK_TRANSFER, null, course(course.getId()))));
    }

    @Test
    void customerCannotViewAnotherCustomersOrder() {
        ShopOrder order = order("someone-else", OrderStatus.PENDING, PaymentStatus.UNPAID);
        when(orderRepository.findById(order.getId())).thenReturn(Optional.of(order));

        assertErrorCode("APP_DATA404", () -> service.view(order.getId()));
    }

    @Test
    void customerCannotCancelAnotherCustomersOrder() {
        ShopOrder order = order("someone-else", OrderStatus.PENDING, PaymentStatus.UNPAID);
        when(orderCommonService.lockOrder(order.getId())).thenReturn(order);

        assertErrorCode("APP_DATA404", () -> service.cancel(order.getId()));
        verify(orderCommonService, never()).cancel(any(), any(), any());
    }

    @Test
    void customerCancelsOwnPendingUnpaidOrder() {
        ShopOrder order = order(CUSTOMER, OrderStatus.PENDING, PaymentStatus.UNPAID);
        when(orderCommonService.lockOrder(order.getId())).thenReturn(order);

        service.cancel(order.getId());

        verify(orderCommonService).cancel(order, OrderSource.CUSTOMER, null);
    }

    @Test
    void paidOrderCannotBeCancelledByCustomer() {
        ShopOrder order = order(CUSTOMER, OrderStatus.PENDING, PaymentStatus.PAID);
        when(orderCommonService.lockOrder(order.getId())).thenReturn(order);

        assertErrorCode("shop.order.cancel.invalidStatus", () -> service.cancel(order.getId()));
    }

    private ProductSku stubCard(int stock, BigDecimal price) {
        Product product = new Product();
        product.setId(UUID.randomUUID());
        product.setName("Pikachu");
        product.setStatus(PublishStatus.PUBLISHED);
        ProductSku sku = new ProductSku();
        sku.setId(UUID.randomUUID());
        sku.setProductId(product.getId());
        sku.setCardCondition(CardCondition.NM);
        sku.setLanguage(CardLanguage.EN);
        sku.setPrice(price);
        sku.setStockQty(stock);
        when(skuRepository.findAllByIdInForUpdate(anyCollection())).thenReturn(List.of(sku));
        when(productRepository.findAllById(anyCollection())).thenReturn(List.of(product));
        return sku;
    }

    private static CheckoutRequest checkout(PaymentMethod method, String address, CheckoutItemRequest... items) {
        return new CheckoutRequest("Ash", "0900000000", "ash@example.com", address, null, method, List.of(items));
    }

    private static CheckoutItemRequest card(UUID skuId, int quantity) {
        return new CheckoutItemRequest(OrderItemType.CARD, skuId, null, quantity);
    }

    private static CheckoutItemRequest course(UUID courseId) {
        return new CheckoutItemRequest(OrderItemType.COURSE, null, courseId, 1);
    }

    private static ShopOrder order(String customer, OrderStatus status, PaymentStatus paymentStatus) {
        ShopOrder order = new ShopOrder();
        order.setId(UUID.randomUUID());
        order.setCustomerUsername(customer);
        order.setStatus(status);
        order.setPaymentStatus(paymentStatus);
        return order;
    }

    @SuppressWarnings("unchecked")
    private static ArgumentCaptor<List<OrderItem>> itemsCaptor() {
        return ArgumentCaptor.forClass(List.class);
    }
}
