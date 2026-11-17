package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.cardset.CardSetCreateRequest;
import com.fpt.bom.shop.dto.cardset.CardSetUpdateRequest;
import com.fpt.bom.shop.entity.CardSet;
import com.fpt.bom.shop.repository.CardSetRepository;
import com.fpt.bom.shop.repository.ProductRepository;
import com.fpt.bom.shop.testsupport.ShopTestSupport;
import com.fpt.core.common.enums.StatusBasic;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static com.fpt.bom.shop.testsupport.ShopTestSupport.assertErrorCode;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CardSetServiceImplTest {

    @Mock
    private CardSetRepository cardSetRepository;
    @Mock
    private ProductRepository productRepository;

    private CardSetServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new CardSetServiceImpl(cardSetRepository, productRepository, ShopTestSupport.modelMapper());
    }

    @Test
    void createRejectsCodeThatExistsInAnotherCase() {
        when(cardSetRepository.existsByCodeIgnoreCase("SV3PT5")).thenReturn(true);

        assertErrorCode("shop.cardSet.code.existed", () -> service.create(createRequest(" sv3pt5 ")));
        verify(cardSetRepository, never()).save(any());
    }

    @Test
    void createStoresUppercaseCode() {
        service.create(createRequest("sv3pt5"));

        ArgumentCaptor<CardSet> saved = ArgumentCaptor.forClass(CardSet.class);
        verify(cardSetRepository).save(saved.capture());
        assertThat(saved.getValue().getCode()).isEqualTo("SV3PT5");
    }

    @Test
    void deleteRejectsCardSetWithProducts() {
        CardSet cardSet = cardSet("SV3PT5");
        when(cardSetRepository.findById(cardSet.getId())).thenReturn(Optional.of(cardSet));
        when(productRepository.existsByCardSetId(cardSet.getId())).thenReturn(true);

        assertErrorCode("shop.cardSet.inUse", () -> service.delete(cardSet.getId()));
        verify(cardSetRepository, never()).delete(any(CardSet.class));
    }

    @Test
    void updateRejectsCodeChange() {
        CardSet cardSet = cardSet("SV3PT5");
        when(cardSetRepository.findById(cardSet.getId())).thenReturn(Optional.of(cardSet));

        assertErrorCode("shop.cardSet.code.immutable", () -> service.update(updateRequest(cardSet.getId(), "SV4")));
        verify(cardSetRepository, never()).save(any());
    }

    @Test
    void updateAcceptsSameCodeInAnyCase() {
        CardSet cardSet = cardSet("SV3PT5");
        when(cardSetRepository.findById(cardSet.getId())).thenReturn(Optional.of(cardSet));

        service.update(updateRequest(cardSet.getId(), "sv3pt5"));

        verify(cardSetRepository).save(cardSet);
        assertThat(cardSet.getName()).isEqualTo("151");
    }

    private static CardSetCreateRequest createRequest(String code) {
        CardSetCreateRequest request = new CardSetCreateRequest();
        request.setCode(code);
        request.setName(" 151 ");
        request.setStatus(StatusBasic.ACTIVE);
        return request;
    }

    private static CardSetUpdateRequest updateRequest(UUID id, String code) {
        CardSetUpdateRequest request = new CardSetUpdateRequest();
        request.setId(id);
        request.setCode(code);
        request.setName(" 151 ");
        request.setStatus(StatusBasic.ACTIVE);
        return request;
    }

    private static CardSet cardSet(String code) {
        CardSet cardSet = new CardSet();
        cardSet.setId(UUID.randomUUID());
        cardSet.setCode(code);
        cardSet.setName("Old name");
        cardSet.setStatus(StatusBasic.ACTIVE);
        return cardSet;
    }
}
