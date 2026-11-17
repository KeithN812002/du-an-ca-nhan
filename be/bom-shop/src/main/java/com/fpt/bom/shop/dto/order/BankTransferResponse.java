package com.fpt.bom.shop.dto.order;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class BankTransferResponse {

    private String bankCode;

    private String accountNo;

    private String accountName;

    private String amount;

    private String transferContent;

    private String qrUrl;
}
