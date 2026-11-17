package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.store.PublicProductFilterRequest;
import com.fpt.bom.shop.dto.store.StoreCardSetResponse;
import com.fpt.bom.shop.dto.store.StoreProductDetailResponse;
import com.fpt.bom.shop.dto.store.StoreProductResponse;
import com.fpt.bom.shop.dto.store.StoreSkuResponse;
import com.fpt.bom.shop.entity.CardSet;
import com.fpt.bom.shop.entity.Product;
import com.fpt.bom.shop.entity.ProductSku;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.repository.CardSetRepository;
import com.fpt.bom.shop.repository.ProductRepository;
import com.fpt.bom.shop.repository.ProductSkuRepository;
import com.fpt.bom.shop.service.StoreProductService;
import com.fpt.bom.shop.service.support.ShopSpecs;
import com.fpt.core.common.constant.Constants;
import com.fpt.core.common.dto.PageResult;
import com.fpt.core.common.enums.StatusBasic;
import com.fpt.core.common.exception.BaseException;
import com.fpt.core.persistence.spec.SpecificationBuilder;
import com.fpt.core.persistence.util.PageableUtils;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import static com.fpt.core.persistence.spec.JpaFieldSpecifications.eq;
import static com.fpt.core.persistence.spec.JpaFieldSpecifications.in;

@Service
@RequiredArgsConstructor
public class StoreProductServiceImpl implements StoreProductService {

    /** Largest stock figure shown publicly; anything above is reported as this value. */
    private static final int PUBLIC_STOCK_CAP = 10;

    private final ProductRepository productRepository;
    private final ProductSkuRepository skuRepository;
    private final CardSetRepository cardSetRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public List<StoreCardSetResponse> cardSets() {
        return cardSetRepository.findActiveWithPublishedProducts().stream()
                .map(cardSet -> modelMapper.map(cardSet, StoreCardSetResponse.class))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResult<StoreProductResponse> search(PublicProductFilterRequest filter) {
        boolean sortByMinPrice = PublicProductFilterRequest.SORT_MIN_PRICE.equals(filter.getFieldName());
        boolean ascending = Constants.PAGINATION.SORT_TYPE_ASC.equals(filter.getSortType());

        SpecificationBuilder<Product> builder = buildSearchSpec(filter);
        Pageable pageable;
        if (sortByMinPrice) {
            // minPrice is not a column: the ordering is applied by a specification over the SKU table.
            builder.and(orderByMinPrice(ascending));
            pageable = PageableUtils.pageable(filter.getPageNumber() - 1, filter.getPageSize(), null);
        } else {
            pageable = PageableUtils.pageable(filter);
        }

        Page<Product> page = productRepository.findAll(builder.build(), Objects.requireNonNull(pageable));
        List<Product> products = page.getContent();
        Map<UUID, List<ProductSku>> skusByProduct = products.isEmpty() ? Map.of()
                : skuRepository.findByProductIdIn(products.stream().map(Product::getId).toList()).stream()
                        .collect(Collectors.groupingBy(ProductSku::getProductId));
        Map<UUID, CardSet> sets = cardSets(products);
        return PageableUtils.toPageResult(page, product -> toResponse(product,
                skusByProduct.getOrDefault(product.getId(), List.of()), sets));
    }

    @Override
    @Transactional(readOnly = true)
    public StoreProductDetailResponse view(UUID id) {
        Product product = productRepository.findById(Objects.requireNonNull(id))
                .filter(found -> found.getStatus() == PublishStatus.PUBLISHED)
                .orElseThrow(() -> new BaseException("APP_DATA404"));
        Map<UUID, CardSet> sets = cardSets(List.of(product));
        CardSet cardSet = product.getCardSetId() == null ? null : sets.get(product.getCardSetId());
        if (product.getCardSetId() != null && (cardSet == null || cardSet.getStatus() != StatusBasic.ACTIVE)) {
            throw new BaseException("APP_DATA404");
        }

        List<ProductSku> skus = skuRepository.findByProductIdOrderByCreatedDateAsc(product.getId());
        StoreProductDetailResponse response = modelMapper.map(product, StoreProductDetailResponse.class);
        fillSummary(response, skus, cardSet);
        response.setCardSetCode(cardSet == null ? null : cardSet.getCode());
        response.setSkus(skus.stream()
                .map(sku -> new StoreSkuResponse(sku.getId(), sku.getCardCondition(), sku.getLanguage(),
                        sku.getPrice(), Math.min(sku.getStockQty(), PUBLIC_STOCK_CAP), sku.getStockQty() > 0))
                .toList());
        return response;
    }

    private SpecificationBuilder<Product> buildSearchSpec(PublicProductFilterRequest filter) {
        SpecificationBuilder<Product> builder = new SpecificationBuilder<>();
        builder.and(eq("status", PublishStatus.PUBLISHED));
        builder.and(cardSetVisible());
        builder.and(ShopSpecs.keyword(filter.getKeyword(), "name", "cardNumber"));
        builder.and(eq("productType", filter.getProductType()));
        builder.and(eq("cardSetId", filter.getCardSetId()));
        builder.and(in("rarity", filter.getRarity()));
        if (Boolean.TRUE.equals(filter.getFeatured())) {
            builder.and(eq("isFeatured", Boolean.TRUE));
        }
        builder.and(skuMatches(filter));
        return builder;
    }

    /** A product is listed when it has no set or its set is ACTIVE. */
    private Specification<Product> cardSetVisible() {
        return (root, query, cb) -> {
            Subquery<UUID> activeSets = query.subquery(UUID.class);
            Root<CardSet> set = activeSets.from(CardSet.class);
            activeSets.select(set.get("id")).where(cb.equal(set.get("status"), StatusBasic.ACTIVE));
            return cb.or(cb.isNull(root.get("cardSetId")), root.get("cardSetId").in(activeSets));
        };
    }

    /** Requires one SKU that satisfies every SKU-level filter at once; null when none of them is set. */
    private Specification<Product> skuMatches(PublicProductFilterRequest filter) {
        boolean inStock = Boolean.TRUE.equals(filter.getInStock());
        boolean anyFilter = notEmpty(filter.getCardCondition()) || notEmpty(filter.getLanguage())
                || filter.getPriceFrom() != null || filter.getPriceTo() != null || inStock;
        if (!anyFilter) {
            return null;
        }
        return (root, query, cb) -> {
            Subquery<Integer> skuQuery = query.subquery(Integer.class);
            Root<ProductSku> sku = skuQuery.from(ProductSku.class);
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(sku.get("productId"), root.get("id")));
            if (notEmpty(filter.getCardCondition())) {
                predicates.add(sku.get("cardCondition").in(filter.getCardCondition()));
            }
            if (notEmpty(filter.getLanguage())) {
                predicates.add(sku.get("language").in(filter.getLanguage()));
            }
            if (filter.getPriceFrom() != null) {
                predicates.add(cb.greaterThanOrEqualTo(sku.<BigDecimal>get("price"), filter.getPriceFrom()));
            }
            if (filter.getPriceTo() != null) {
                predicates.add(cb.lessThanOrEqualTo(sku.<BigDecimal>get("price"), filter.getPriceTo()));
            }
            if (inStock) {
                predicates.add(cb.greaterThan(sku.<Integer>get("stockQty"), 0));
            }
            skuQuery.select(cb.literal(1)).where(predicates.toArray(new Predicate[0]));
            return cb.exists(skuQuery);
        };
    }

    /** Orders the result by the cheapest SKU price; skipped for the count query. */
    private Specification<Product> orderByMinPrice(boolean ascending) {
        return (root, query, cb) -> {
            if (query != null && !Long.class.equals(query.getResultType())
                    && !long.class.equals(query.getResultType())) {
                Subquery<BigDecimal> minPrice = query.subquery(BigDecimal.class);
                Root<ProductSku> sku = minPrice.from(ProductSku.class);
                minPrice.select(cb.min(sku.<BigDecimal>get("price")))
                        .where(cb.equal(sku.get("productId"), root.get("id")));
                query.orderBy(ascending ? cb.asc(minPrice) : cb.desc(minPrice), cb.desc(root.get("createdDate")));
            }
            return null;
        };
    }

    private static boolean notEmpty(Collection<?> values) {
        return values != null && !values.isEmpty();
    }

    private Map<UUID, CardSet> cardSets(Collection<Product> products) {
        Set<UUID> setIds = products.stream().map(Product::getCardSetId).filter(Objects::nonNull)
                .collect(Collectors.toSet());
        if (setIds.isEmpty()) {
            return Map.of();
        }
        return cardSetRepository.findAllById(setIds).stream()
                .collect(Collectors.toMap(CardSet::getId, set -> set));
    }

    private StoreProductResponse toResponse(Product product, List<ProductSku> skus, Map<UUID, CardSet> sets) {
        StoreProductResponse response = modelMapper.map(product, StoreProductResponse.class);
        fillSummary(response, skus, product.getCardSetId() == null ? null : sets.get(product.getCardSetId()));
        return response;
    }

    private static void fillSummary(StoreProductResponse response, List<ProductSku> skus, CardSet cardSet) {
        response.setCardSetName(cardSet == null ? null : cardSet.getName());
        response.setMinPrice(skus.stream().map(ProductSku::getPrice).min(Comparator.naturalOrder()).orElse(null));
        response.setInStock(skus.stream().anyMatch(sku -> sku.getStockQty() != null && sku.getStockQty() > 0));
    }
}
