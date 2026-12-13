package com.fpt.bom.shop.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Shop settings bound from configuration (prefix {@code shop}): flat shipping fee and the bank account shown on
 * bank-transfer orders.
 */
@Data
@Component
@ConfigurationProperties(prefix = "shop")
public class ShopProperties {

    private BigDecimal shippingFee = BigDecimal.ZERO;

    private Payment payment = new Payment();

    private Chat chat = new Chat();

    @Data
    public static class Payment {
        private String bankCode;
        private String accountNo;
        private String accountName;
    }

    /** Storefront chatbot; disabled while {@code apiKey} is blank. */
    @Data
    public static class Chat {
        private String apiKey;
        private String model = "claude-haiku-5-5";
        /** Upper bound on model/tool round trips per chat request. */
        private int maxToolRounds = 5;
    }
}
