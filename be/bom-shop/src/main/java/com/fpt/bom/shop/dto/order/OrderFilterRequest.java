package com.fpt.bom.shop.dto.order;

import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.bom.shop.enums.PaymentMethod;
import com.fpt.bom.shop.enums.PaymentStatus;
import com.fpt.core.common.dto.PagingBase;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Data
@EqualsAndHashCode(callSuper = true)
public class OrderFilterRequest extends PagingBase {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "code", "customerUsername", "receiverName", "phone", "total", "paymentMethod", "status", "paymentStatus",
            "createdDate", "updatedDate");

    private String keyword;

    private List<OrderStatus> status;

    private List<PaymentStatus> paymentStatus;

    private PaymentMethod paymentMethod;

    private LocalDateTime createdDateFrom;

    private LocalDateTime createdDateTo;

    @Override
    protected Set<String> getAllowedSortFields() {
        return ALLOWED_SORT_FIELDS;
    }
}
