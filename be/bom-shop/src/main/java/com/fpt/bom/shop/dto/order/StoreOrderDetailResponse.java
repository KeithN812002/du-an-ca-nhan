package com.fpt.bom.shop.dto.order;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class StoreOrderDetailResponse extends OrderDetailResponse {

    /** Present only for an unpaid, non-cancelled bank-transfer order. */
    private BankTransferResponse bankTransfer;
}
