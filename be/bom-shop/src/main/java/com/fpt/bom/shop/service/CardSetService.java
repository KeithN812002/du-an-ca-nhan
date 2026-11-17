package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.cardset.CardSetCreateRequest;
import com.fpt.bom.shop.dto.cardset.CardSetFilterRequest;
import com.fpt.bom.shop.dto.cardset.CardSetResponse;
import com.fpt.bom.shop.dto.cardset.CardSetUpdateRequest;
import com.fpt.core.common.dto.OptionResponse;
import com.fpt.core.common.dto.PageResult;

import java.util.List;
import java.util.UUID;

public interface CardSetService {

    List<OptionResponse> options();

    PageResult<CardSetResponse> search(CardSetFilterRequest filter);

    CardSetResponse view(UUID id);

    void create(CardSetCreateRequest request);

    void update(CardSetUpdateRequest request);

    void delete(UUID id);
}
