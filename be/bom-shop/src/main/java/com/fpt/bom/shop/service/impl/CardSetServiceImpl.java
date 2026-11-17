package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.cardset.CardSetCreateRequest;
import com.fpt.bom.shop.dto.cardset.CardSetFilterRequest;
import com.fpt.bom.shop.dto.cardset.CardSetResponse;
import com.fpt.bom.shop.dto.cardset.CardSetUpdateRequest;
import com.fpt.bom.shop.entity.CardSet;
import com.fpt.bom.shop.repository.CardSetRepository;
import com.fpt.bom.shop.repository.ProductRepository;
import com.fpt.bom.shop.service.CardSetService;
import com.fpt.bom.shop.service.support.ShopSpecs;
import com.fpt.core.common.dto.OptionResponse;
import com.fpt.core.common.dto.PageResult;
import com.fpt.core.common.enums.StatusBasic;
import com.fpt.core.common.exception.BaseException;
import com.fpt.core.persistence.spec.SpecificationBuilder;
import com.fpt.core.persistence.util.PageableUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.fpt.core.persistence.spec.JpaFieldSpecifications.in;
import static com.fpt.core.persistence.spec.JpaStringSpecifications.like;

@Slf4j
@Service
@RequiredArgsConstructor
public class CardSetServiceImpl implements CardSetService {

    private final CardSetRepository cardSetRepository;
    private final ProductRepository productRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public List<OptionResponse> options() {
        return cardSetRepository.findByStatusOrderByNameAsc(StatusBasic.ACTIVE).stream()
                .map(cardSet -> new OptionResponse(cardSet.getId().toString(), cardSet.getName()))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResult<CardSetResponse> search(CardSetFilterRequest filter) {
        Pageable pageable = PageableUtils.pageable(filter);
        Page<CardSet> page = cardSetRepository.findAll(buildSearchSpec(filter), Objects.requireNonNull(pageable));
        Map<UUID, Long> productCounts = productCounts(page.getContent());
        return PageableUtils.toPageResult(page, cardSet -> toResponse(cardSet, productCounts));
    }

    @Override
    @Transactional(readOnly = true)
    public CardSetResponse view(UUID id) {
        CardSet cardSet = findOrThrow(id);
        return toResponse(cardSet, productCounts(List.of(cardSet)));
    }

    @Override
    @Transactional
    public void create(CardSetCreateRequest request) {
        request.setCode(normalizeCode(request.getCode()));
        if (cardSetRepository.existsByCodeIgnoreCase(request.getCode())) {
            throw new BaseException("shop.cardSet.code.existed");
        }
        CardSet cardSet = modelMapper.map(request, CardSet.class);
        cardSet.setName(cardSet.getName().trim());
        cardSetRepository.save(cardSet);
        log.info("Created card set: id={}, code={}", cardSet.getId(), cardSet.getCode());
    }

    @Override
    @Transactional
    public void update(CardSetUpdateRequest request) {
        request.setCode(normalizeCode(request.getCode()));
        CardSet cardSet = findOrThrow(request.getId());
        if (!cardSet.getCode().equals(request.getCode())) {
            throw new BaseException("shop.cardSet.code.immutable");
        }
        modelMapper.map(request, cardSet);
        cardSet.setName(cardSet.getName().trim());
        cardSetRepository.save(cardSet);
        log.info("Updated card set: id={}, code={}", cardSet.getId(), cardSet.getCode());
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        CardSet cardSet = findOrThrow(id);
        if (productRepository.existsByCardSetId(cardSet.getId())) {
            throw new BaseException("shop.cardSet.inUse");
        }
        cardSetRepository.delete(cardSet);
        log.info("Deleted card set: id={}, code={}", cardSet.getId(), cardSet.getCode());
    }

    private CardSet findOrThrow(UUID id) {
        return cardSetRepository.findById(Objects.requireNonNull(id))
                .orElseThrow(() -> new BaseException("APP_DATA404"));
    }

    private static String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    private Specification<CardSet> buildSearchSpec(CardSetFilterRequest filter) {
        SpecificationBuilder<CardSet> builder = new SpecificationBuilder<>();
        builder.and(ShopSpecs.keyword(filter.getKeyword(), "code", "name"));
        builder.and(like("series", filter.getSeries()));
        builder.and(in("status", filter.getStatus()));
        return builder.build();
    }

    private Map<UUID, Long> productCounts(List<CardSet> cardSets) {
        if (cardSets.isEmpty()) {
            return Map.of();
        }
        return productRepository.countByCardSetIds(cardSets.stream().map(CardSet::getId).toList()).stream()
                .collect(Collectors.toMap(ProductRepository.CardSetCountView::getCardSetId,
                        ProductRepository.CardSetCountView::getProductCount, (a, b) -> a));
    }

    private CardSetResponse toResponse(CardSet cardSet, Map<UUID, Long> productCounts) {
        CardSetResponse response = modelMapper.map(cardSet, CardSetResponse.class);
        response.setProductCount(productCounts.getOrDefault(cardSet.getId(), 0L));
        return response;
    }
}
