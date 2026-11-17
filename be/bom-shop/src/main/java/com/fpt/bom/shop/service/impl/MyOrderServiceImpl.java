package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.config.ShopProperties;
import com.fpt.bom.shop.dto.order.CheckoutItemRequest;
import com.fpt.bom.shop.dto.order.CheckoutRequest;
import com.fpt.bom.shop.dto.order.MyOrderFilterRequest;
import com.fpt.bom.shop.dto.order.OrderResponse;
import com.fpt.bom.shop.dto.order.StoreOrderDetailResponse;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.entity.Enrollment;
import com.fpt.bom.shop.entity.OrderItem;
import com.fpt.bom.shop.entity.Product;
import com.fpt.bom.shop.entity.ProductSku;
import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.EnrollmentStatus;
import com.fpt.bom.shop.enums.OrderAction;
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
import com.fpt.bom.shop.service.MyOrderService;
import com.fpt.bom.shop.service.OrderCommonService;
import com.fpt.bom.shop.service.OrderHistoryService;
import com.fpt.bom.shop.service.support.OrderAssembler;
import com.fpt.core.common.dto.PageResult;
import com.fpt.core.common.exception.BaseException;
import com.fpt.core.persistence.spec.SpecificationBuilder;
import com.fpt.core.persistence.util.PageableUtils;
import com.fpt.core.security.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.fpt.core.persistence.spec.JpaFieldSpecifications.eq;
import static com.fpt.core.persistence.spec.JpaFieldSpecifications.in;

@Slf4j
@Service
@RequiredArgsConstructor
public class MyOrderServiceImpl implements MyOrderService {

    private static final int MAX_ORDER_LINES = 50;

    private final ShopOrderRepository orderRepository;
    private final OrderItemRepository itemRepository;
    private final ProductSkuRepository skuRepository;
    private final ProductRepository productRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final OrderCommonService orderCommonService;
    private final OrderHistoryService historyService;
    private final OrderAssembler orderAssembler;
    private final ShopProperties shopProperties;

    @Override
    @Transactional
    public StoreOrderDetailResponse create(CheckoutRequest request) {
        String username = SecurityUtils.getCurrentUsername();
        List<CheckoutItemRequest> lines = request.getItems();
        if (lines == null || lines.isEmpty() || lines.size() > MAX_ORDER_LINES) {
            throw new BaseException("shop.order.items.size");
        }

        Set<UUID> skuIds = new LinkedHashSet<>();
        Set<UUID> courseIds = new LinkedHashSet<>();
        for (CheckoutItemRequest line : lines) {
            if (line.getItemType() == OrderItemType.CARD) {
                if (line.getSkuId() == null || !skuIds.add(line.getSkuId())) {
                    throw new BaseException("shop.order.item.invalid");
                }
            } else if (line.getCourseId() == null || line.getQuantity() != 1 || !courseIds.add(line.getCourseId())) {
                throw new BaseException("shop.order.item.invalid");
            }
        }

        boolean hasPhysical = !skuIds.isEmpty();
        String shippingAddress = StringUtils.hasText(request.getShippingAddress())
                ? request.getShippingAddress().trim() : null;
        if (hasPhysical && shippingAddress == null) {
            throw new BaseException("shop.order.address.required");
        }
        if (!hasPhysical && request.getPaymentMethod() == PaymentMethod.COD) {
            throw new BaseException("shop.order.cod.notAllowed");
        }

        // Lock the SKU rows before reading stock so two concurrent orders cannot both pass the stock check.
        Map<UUID, ProductSku> skus = skuIds.isEmpty() ? Map.of()
                : skuRepository.findAllByIdInForUpdate(skuIds).stream()
                        .collect(Collectors.toMap(ProductSku::getId, Function.identity()));
        Map<UUID, Product> products = skus.isEmpty() ? Map.of()
                : productRepository.findAllById(skus.values().stream().map(ProductSku::getProductId)
                        .collect(Collectors.toSet())).stream()
                        .collect(Collectors.toMap(Product::getId, Function.identity()));
        Map<UUID, Course> courses = courseIds.isEmpty() ? Map.of()
                : courseRepository.findAllById(courseIds).stream()
                        .collect(Collectors.toMap(Course::getId, Function.identity()));
        Set<UUID> enrolledCourseIds = courseIds.isEmpty() ? Set.of()
                : enrollmentRepository.findByUsernameAndCourseIdInAndStatus(username, courseIds,
                        EnrollmentStatus.ACTIVE).stream()
                        .map(Enrollment::getCourseId).collect(Collectors.toSet());

        List<OrderItem> items = new ArrayList<>();
        List<ProductSku> stockChanged = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CheckoutItemRequest line : lines) {
            OrderItem item = new OrderItem();
            item.setItemType(line.getItemType());
            item.setQuantity(line.getQuantity());
            if (line.getItemType() == OrderItemType.CARD) {
                ProductSku sku = skus.get(line.getSkuId());
                Product product = sku == null ? null : products.get(sku.getProductId());
                if (product == null || product.getStatus() != PublishStatus.PUBLISHED) {
                    throw new BaseException("shop.order.item.unavailable",
                            (Object) (product != null ? product.getName() : String.valueOf(line.getSkuId())));
                }
                if (sku.getStockQty() < line.getQuantity()) {
                    throw new BaseException("shop.order.stock.insufficient", product.getName(), sku.getStockQty());
                }
                sku.setStockQty(sku.getStockQty() - line.getQuantity());
                stockChanged.add(sku);
                item.setSkuId(sku.getId());
                item.setItemName(product.getName());
                item.setItemDetail(sku.getCardCondition() + " · " + sku.getLanguage());
                item.setImageUrl(product.getImageUrl());
                item.setUnitPrice(sku.getPrice());
            } else {
                Course course = courses.get(line.getCourseId());
                if (course == null || course.getStatus() != PublishStatus.PUBLISHED) {
                    throw new BaseException("shop.order.item.unavailable",
                            (Object) (course != null ? course.getTitle() : String.valueOf(line.getCourseId())));
                }
                if (enrolledCourseIds.contains(course.getId())) {
                    throw new BaseException("shop.order.course.alreadyEnrolled", (Object) course.getTitle());
                }
                item.setCourseId(course.getId());
                item.setItemName(course.getTitle());
                item.setImageUrl(course.getThumbnailUrl());
                item.setUnitPrice(course.getPrice());
            }
            item.setLineTotal(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            subtotal = subtotal.add(item.getLineTotal());
            items.add(item);
        }

        BigDecimal shippingFee = hasPhysical && shopProperties.getShippingFee() != null
                ? shopProperties.getShippingFee() : BigDecimal.ZERO;

        ShopOrder order = new ShopOrder();
        order.setCode(String.format("PKA-%06d", orderRepository.getNextSequenceId()));
        order.setCustomerUsername(username);
        order.setReceiverName(request.getReceiverName().trim());
        order.setPhone(request.getPhone().trim());
        order.setEmail(request.getEmail().trim());
        order.setShippingAddress(shippingAddress);
        order.setNote(StringUtils.hasText(request.getNote()) ? request.getNote().trim() : null);
        order.setPaymentMethod(request.getPaymentMethod());
        order.setPaymentStatus(PaymentStatus.UNPAID);
        order.setStatus(OrderStatus.PENDING);
        order.setHasPhysical(hasPhysical);
        order.setSubtotal(subtotal);
        order.setShippingFee(shippingFee);
        order.setTotal(subtotal.add(shippingFee));
        orderRepository.save(order);

        items.forEach(item -> item.setOrderId(order.getId()));
        itemRepository.saveAll(items);
        skuRepository.saveAll(stockChanged);
        historyService.logStateChange(order, OrderAction.CREATE, OrderSource.CUSTOMER, null, null);

        log.info("Created order: code={}, customer={}, lines={}, total={}", order.getCode(), username, items.size(),
                order.getTotal());
        return orderAssembler.toStoreDetail(order);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResult<OrderResponse> search(MyOrderFilterRequest filter) {
        SpecificationBuilder<ShopOrder> builder = new SpecificationBuilder<>();
        builder.and(eq("customerUsername", SecurityUtils.getCurrentUsername()));
        builder.and(in("status", filter.getStatus()));
        Specification<ShopOrder> spec = builder.build();

        Pageable pageable = PageableUtils.pageable(filter);
        Page<ShopOrder> page = orderRepository.findAll(spec, Objects.requireNonNull(pageable));
        return orderAssembler.toPage(page);
    }

    @Override
    @Transactional(readOnly = true)
    public StoreOrderDetailResponse view(UUID id) {
        ShopOrder order = orderRepository.findById(Objects.requireNonNull(id))
                .filter(found -> found.getCustomerUsername().equals(SecurityUtils.getCurrentUsername()))
                .orElseThrow(() -> new BaseException("APP_DATA404"));
        return orderAssembler.toStoreDetail(order);
    }

    @Override
    @Transactional
    public void cancel(UUID id) {
        ShopOrder order = orderCommonService.lockOrder(id);
        if (!order.getCustomerUsername().equals(SecurityUtils.getCurrentUsername())) {
            throw new BaseException("APP_DATA404");
        }
        if (order.getStatus() != OrderStatus.PENDING || order.getPaymentStatus() != PaymentStatus.UNPAID) {
            throw new BaseException("shop.order.cancel.invalidStatus");
        }
        orderCommonService.cancel(order, OrderSource.CUSTOMER, null);
    }
}
