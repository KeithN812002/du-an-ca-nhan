package com.fpt.bom.shop.dto.product;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class ProductUpdateRequest extends ProductCreateRequest {

    @NotNull(message = "{common.id.notNull}")
    private UUID id;
}
