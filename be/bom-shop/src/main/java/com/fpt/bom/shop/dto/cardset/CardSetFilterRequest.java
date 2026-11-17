package com.fpt.bom.shop.dto.cardset;

import com.fpt.core.common.dto.PagingBase;
import com.fpt.core.common.enums.StatusBasic;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.util.List;
import java.util.Set;

@Data
@EqualsAndHashCode(callSuper = true)
public class CardSetFilterRequest extends PagingBase {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "code", "name", "series", "releaseDate", "status", "createdDate", "updatedDate");

    private String keyword;

    private String series;

    private List<StatusBasic> status;

    @Override
    protected Set<String> getAllowedSortFields() {
        return ALLOWED_SORT_FIELDS;
    }
}
