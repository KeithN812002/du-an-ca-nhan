package com.fpt.bom.shop.service.support;

import com.fpt.bom.shop.config.ShopProperties;
import com.fpt.bom.shop.dto.order.BankTransferResponse;
import com.fpt.bom.shop.dto.order.OrderDetailResponse;
import com.fpt.bom.shop.dto.order.OrderHistoryResponse;
import com.fpt.bom.shop.dto.order.OrderItemResponse;
import com.fpt.bom.shop.dto.order.OrderResponse;
import com.fpt.bom.shop.dto.order.StoreOrderDetailResponse;
import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.bom.shop.enums.PaymentMethod;
import com.fpt.bom.shop.enums.PaymentStatus;
import com.fpt.bom.shop.repository.OrderHistoryRepository;
import com.fpt.bom.shop.repository.OrderItemRepository;
import com.fpt.core.common.dto.PageResult;
import com.fpt.core.persistence.util.PageableUtils;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.util.UriUtils;

import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Builds order views for the admin and customer APIs, including the bank-transfer payment instructions. */
@Component
@RequiredArgsConstructor
public class OrderAssembler {

    private static final String QR_IMAGE_BASE_URL = "https://img.vietqr.io/image/";

    private final OrderItemRepository itemRepository;
    private final OrderHistoryRepository historyRepository;
    private final ShopProperties shopProperties;
    private final ModelMapper modelMapper;

    public List<OrderResponse> toResponses(List<ShopOrder> orders) {
        if (orders.isEmpty()) {
            return List.of();
        }
        Map<UUID, Long> itemCounts = itemRepository.countByOrderIds(orders.stream().map(ShopOrder::getId).toList())
                .stream()
                .collect(Collectors.toMap(OrderItemRepository.ItemCountView::getOrderId,
                        OrderItemRepository.ItemCountView::getItemCount, (a, b) -> a));
        return orders.stream().map(order -> {
            OrderResponse response = modelMapper.map(order, OrderResponse.class);
            response.setItemCount(itemCounts.getOrDefault(order.getId(), 0L));
            return response;
        }).toList();
    }

    public PageResult<OrderResponse> toPage(Page<ShopOrder> page) {
        Map<UUID, OrderResponse> byId = toResponses(page.getContent()).stream()
                .collect(Collectors.toMap(OrderResponse::getId, Function.identity()));
        return PageableUtils.toPageResult(page, order -> byId.get(order.getId()));
    }

    /** Admin view: full history including who performed each step. */
    public OrderDetailResponse toDetail(ShopOrder order) {
        OrderDetailResponse response = modelMapper.map(order, OrderDetailResponse.class);
        fillDetail(response, order, true);
        return response;
    }

    /** Customer view: history without actor names, plus payment instructions when a transfer is still due. */
    public StoreOrderDetailResponse toStoreDetail(ShopOrder order) {
        StoreOrderDetailResponse response = modelMapper.map(order, StoreOrderDetailResponse.class);
        fillDetail(response, order, false);
        boolean transferDue = order.getPaymentMethod() == PaymentMethod.BANK_TRANSFER
                && order.getPaymentStatus() == PaymentStatus.UNPAID
                && order.getStatus() != OrderStatus.CANCELLED;
        if (transferDue) {
            response.setBankTransfer(bankTransfer(order));
        }
        return response;
    }

    private void fillDetail(OrderDetailResponse response, ShopOrder order, boolean exposeActor) {
        List<OrderItemResponse> items = itemRepository.findByOrderIdOrderByCreatedDateAsc(order.getId()).stream()
                .map(item -> modelMapper.map(item, OrderItemResponse.class))
                .toList();
        response.setItems(items);
        response.setItemCount(items.size());
        response.setHistories(historyRepository.findByOrderIdOrderByCreatedDateAsc(order.getId()).stream()
                .map(history -> new OrderHistoryResponse(history.getAction(), history.getSource(),
                        history.getFromStatus(), history.getToStatus(), history.getNote(),
                        exposeActor ? history.getCreatedBy() : null, history.getCreatedDate()))
                .toList());
    }

    private BankTransferResponse bankTransfer(ShopOrder order) {
        ShopProperties.Payment payment = shopProperties.getPayment();
        String amount = order.getTotal().setScale(0, RoundingMode.HALF_UP).toPlainString();
        return BankTransferResponse.builder()
                .bankCode(payment.getBankCode())
                .accountNo(payment.getAccountNo())
                .accountName(payment.getAccountName())
                .amount(amount)
                .transferContent(order.getCode())
                .qrUrl(qrUrl(payment, amount, order.getCode()))
                .build();
    }

    /** VietQR image link; null when the bank account is not configured. */
    private String qrUrl(ShopProperties.Payment payment, String amount, String transferContent) {
        if (!StringUtils.hasText(payment.getBankCode()) || !StringUtils.hasText(payment.getAccountNo())) {
            return null;
        }
        StringBuilder url = new StringBuilder(QR_IMAGE_BASE_URL)
                .append(UriUtils.encodePathSegment(payment.getBankCode().trim(), StandardCharsets.UTF_8))
                .append('-')
                .append(UriUtils.encodePathSegment(payment.getAccountNo().trim(), StandardCharsets.UTF_8))
                .append("-compact2.png?amount=").append(amount)
                .append("&addInfo=").append(UriUtils.encodeQueryParam(transferContent, StandardCharsets.UTF_8));
        if (StringUtils.hasText(payment.getAccountName())) {
            url.append("&accountName=")
                    .append(UriUtils.encodeQueryParam(payment.getAccountName().trim(), StandardCharsets.UTF_8));
        }
        return url.toString();
    }
}
