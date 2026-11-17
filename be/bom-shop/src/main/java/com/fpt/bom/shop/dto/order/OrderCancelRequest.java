package com.fpt.bom.shop.dto.order;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderCancelRequest {

    @NotNull(message = "{common.id.notNull}")
    private UUID id;

    @NotBlank(message = "{shop.order.cancelReason.notBlank}")
    @Size(max = 500, message = "{shop.order.cancelReason.size}")
    private String reason;
}
