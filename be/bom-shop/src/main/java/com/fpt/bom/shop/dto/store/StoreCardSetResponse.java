package com.fpt.bom.shop.dto.store;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class StoreCardSetResponse {

    private UUID id;

    private String code;

    private String name;

    private String series;

    private String logoUrl;
}
