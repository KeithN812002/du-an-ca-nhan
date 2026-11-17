package com.fpt.bom.shop.dto.order;

import com.fpt.bom.shop.enums.OrderStatus;
import com.fpt.core.common.dto.PagingBase;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;
import java.util.Set;

@Data
@EqualsAndHashCode(callSuper = true)
public class MyOrderFilterRequest extends PagingBase {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("total", "status", "createdDate");

    private List<OrderStatus> status;

    @Override
    protected Set<String> getAllowedSortFields() {
        return ALLOWED_SORT_FIELDS;
    }
}
