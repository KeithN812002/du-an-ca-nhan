package com.fpt.bom.shop.dto.cardset;

import com.fpt.core.common.dto.AuditableResponse;
import com.fpt.core.common.enums.StatusBasic;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class CardSetResponse extends AuditableResponse {

    private UUID id;

    private String code;

    private String name;

    private String series;

    private LocalDate releaseDate;

    private String logoUrl;

    private StatusBasic status;

    private long productCount;
}
