package com.fpt.bom.shop.dto.cardset;

import com.fpt.core.common.enums.StatusBasic;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CardSetCreateRequest {

    @NotBlank(message = "{shop.cardSet.code.notBlank}")
    @Size(max = 20, message = "{shop.cardSet.code.size}")
    @Pattern(regexp = "^[A-Za-z0-9-]*$", message = "{shop.cardSet.code.pattern}")
    private String code;

    @NotBlank(message = "{shop.cardSet.name.notBlank}")
    @Size(max = 200, message = "{shop.cardSet.name.size}")
    private String name;

    @Size(max = 100, message = "{shop.cardSet.series.size}")
    private String series;

    private LocalDate releaseDate;

    @Size(max = 1000, message = "{shop.cardSet.logoUrl.size}")
    private String logoUrl;

    @NotNull(message = "{status.notNull}")
    private StatusBasic status;
}
