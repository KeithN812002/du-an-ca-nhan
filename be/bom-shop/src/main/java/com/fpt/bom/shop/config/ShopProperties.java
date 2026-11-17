package com.fpt.bom.shop.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Shop settings bound from Consul (prefix {@code shop}): flat shipping fee and the bank account shown on
 * bank-transfer orders.
 */
@Data
@Component
@ConfigurationProperties(prefix = "shop")
public class ShopProperties {

    private BigDecimal shippingFee = BigDecimal.ZERO;

    private Payment payment = new Payment();

    @Data
    public static class Payment {
        private String bankCode;
        private String accountNo;
        private String accountName;
    }
}
