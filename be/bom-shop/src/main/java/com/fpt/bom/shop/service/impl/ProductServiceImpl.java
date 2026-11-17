package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.product.ProductCreateRequest;
import com.fpt.bom.shop.dto.product.ProductDetailResponse;
import com.fpt.bom.shop.dto.product.ProductFilterRequest;
import com.fpt.bom.shop.dto.product.ProductResponse;
import com.fpt.bom.shop.dto.product.ProductUpdateRequest;
import com.fpt.bom.shop.dto.product.SkuRequest;
import com.fpt.bom.shop.dto.product.SkuResponse;
import com.fpt.bom.shop.entity.CardSet;
import com.fpt.bom.shop.entity.Product;
import com.fpt.bom.shop.entity.ProductSku;
import com.fpt.bom.shop.enums.CardCondition;
import com.fpt.bom.shop.enums.ProductType;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.repository.CardSetRepository;
import com.fpt.bom.shop.repository.ProductRepository;
import com.fpt.bom.shop.repository.ProductSkuRepository;
import com.fpt.bom.shop.service.ProductService;
import com.fpt.bom.shop.service.support.ShopSpecs;
import com.fpt.core.common.dto.PageResult;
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
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.fpt.core.persistence.spec.JpaFieldSpecifications.eq;
import static com.fpt.core.persistence.spec.JpaFieldSpecifications.in;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductSkuRepository skuRepository;
    private final CardSetRepository cardSetRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional(readOnly = true)
    public PageResult<ProductResponse> search(ProductFilterRequest filter) {
        Pageable pageable = PageableUtils.pageable(filter);
        Page<Product> page = productRepository.findAll(buildSearchSpec(filter), Objects.requireNonNull(pageable));
        List<Product> products = page.getContent();
        Map<UUID, List<ProductSku>> skusByProduct = skusByProduct(products);
        Map<UUID, String> setNames = setNames(products);
        return PageableUtils.toPageResult(page,
                product -> toResponse(product, skusByProduct.getOrDefault(product.getId(), List.of()), setNames));
    }

    @Override
    @Transactional(readOnly = true)
    public ProductDetailResponse view(UUID id) {
        Product product = findOrThrow(id);
        List<ProductSku> skus = skuRepository.findByProductIdOrderByCreatedDateAsc(product.getId());
        ProductDetailResponse response = modelMapper.map(product, ProductDetailResponse.class);
        fillSummary(response, skus, setName(setNames(List.of(product)), product.getCardSetId()));
        response.setSkus(skus.stream().map(sku -> modelMapper.map(sku, SkuResponse.class)).toList());
        return response;
    }

    @Override
    @Transactional
    public void create(ProductCreateRequest request) {
        normalize(request);
        validate(request);

        Product product = modelMapper.map(request, Product.class);
        product.setId(null);
        product.setCode(String.format("PRD-%06d", productRepository.getNextSequenceId()));
        productRepository.save(product);

        saveSkus(product.getId(), request.getSkus(), List.of());
        log.info("Created product: id={}, code={}", product.getId(), product.getCode());
    }

    @Override
    @Transactional
    public void update(ProductUpdateRequest request) {
        Product product = findOrThrow(request.getId());
        if (product.getProductType() != request.getProductType()) {
            throw new BaseException("shop.product.type.immutable");
        }
        normalize(request);
        validate(request);

        modelMapper.map(request, product);
        productRepository.save(product);

        List<UUID> existingIds = skuRepository.findByProductIdOrderByCreatedDateAsc(product.getId()).stream()
                .map(ProductSku::getId).toList();
        // Lock the rows so a concurrent order cannot decrement stock between this read and the overwrite below.
        List<ProductSku> existing = existingIds.isEmpty() ? List.of()
                : skuRepository.findAllByIdInForUpdate(existingIds);
        saveSkus(product.getId(), request.getSkus(), existing);
        log.info("Updated product: id={}, code={}", product.getId(), product.getCode());
    }

    @Override
    @Transactional
    public void delete(UUID id) {
        Product product = findOrThrow(id);
        if (product.getStatus() != PublishStatus.DRAFT) {
            throw new BaseException("shop.delete.onlyDraft");
        }
        skuRepository.deleteByProductId(product.getId());
        productRepository.delete(product);
        log.info("Deleted product: id={}, code={}", product.getId(), product.getCode());
    }

    private Product findOrThrow(UUID id) {
        return productRepository.findById(Objects.requireNonNull(id))
                .orElseThrow(() -> new BaseException("APP_DATA404"));
    }

    private void normalize(ProductCreateRequest request) {
        request.setName(request.getName().trim());
        request.setCardNumber(StringUtils.hasText(request.getCardNumber()) ? request.getCardNumber().trim() : null);
        request.setImageUrl(StringUtils.hasText(request.getImageUrl()) ? request.getImageUrl().trim() : null);
        if (request.getIsFeatured() == null) {
            request.setIsFeatured(Boolean.FALSE);
        }
    }

    private void validate(ProductCreateRequest request) {
        if (request.getProductType() == ProductType.SINGLE) {
            if (request.getCardSetId() == null || request.getCardNumber() == null || request.getRarity() == null) {
                throw new BaseException("shop.product.single.required");
            }
        } else if (request.getSealedType() == null) {
            throw new BaseException("shop.product.sealed.required");
        }
        if (request.getCardSetId() != null && !cardSetRepository.existsById(request.getCardSetId())) {
            throw new BaseException("APP_DATA404");
        }

        List<SkuRequest> skus = request.getSkus();
        if (skus == null || skus.isEmpty()) {
            throw new BaseException("shop.sku.notEmpty");
        }
        Set<String> variants = new HashSet<>();
        for (SkuRequest sku : skus) {
            boolean sealedCondition = sku.getCardCondition() == CardCondition.SEALED;
            if (sealedCondition != (request.getProductType() == ProductType.SEALED)) {
                throw new BaseException("shop.sku.condition.invalid");
            }
            if (!variants.add(sku.getCardCondition() + "|" + sku.getLanguage())) {
                throw new BaseException("shop.sku.duplicate");
            }
        }
    }

    /** Replaces the product's SKUs by id: present id = update, missing id = new, absent from request = delete. */
    private void saveSkus(UUID productId, List<SkuRequest> requests, List<ProductSku> existing) {
        Map<UUID, ProductSku> existingById = existing.stream()
                .collect(Collectors.toMap(ProductSku::getId, Function.identity()));
        Set<UUID> keptIds = requests.stream()
                .map(SkuRequest::getId)
                .filter(existingById::containsKey)
                .collect(Collectors.toSet());

        List<ProductSku> removed = existing.stream().filter(sku -> !keptIds.contains(sku.getId())).toList();
        if (!removed.isEmpty()) {
            skuRepository.deleteAll(removed);
            // Deletes must hit the database before inserts so a re-added (condition, language) pair does not collide.
            skuRepository.flush();
        }

        for (SkuRequest request : requests) {
            ProductSku sku = request.getId() != null ? existingById.get(request.getId()) : null;
            if (sku == null) {
                sku = new ProductSku();
                sku.setProductId(productId);
            }
            sku.setCardCondition(request.getCardCondition());
            sku.setLanguage(request.getLanguage());
            sku.setPrice(request.getPrice());
            sku.setStockQty(request.getStockQty());
            skuRepository.save(sku);
        }
    }

    private Specification<Product> buildSearchSpec(ProductFilterRequest filter) {
        SpecificationBuilder<Product> builder = new SpecificationBuilder<>();
        builder.and(ShopSpecs.keyword(filter.getKeyword(), "code", "name", "cardNumber"));
        builder.and(eq("productType", filter.getProductType()));
        builder.and(eq("cardSetId", filter.getCardSetId()));
        builder.and(in("rarity", filter.getRarity()));
        builder.and(in("status", filter.getStatus()));
        return builder.build();
    }

    private Map<UUID, List<ProductSku>> skusByProduct(Collection<Product> products) {
        if (products.isEmpty()) {
            return Map.of();
        }
        return skuRepository.findByProductIdIn(products.stream().map(Product::getId).toList()).stream()
                .collect(Collectors.groupingBy(ProductSku::getProductId));
    }

    private Map<UUID, String> setNames(Collection<Product> products) {
        Set<UUID> setIds = products.stream().map(Product::getCardSetId).filter(Objects::nonNull)
                .collect(Collectors.toSet());
        if (setIds.isEmpty()) {
            return Map.of();
        }
        return cardSetRepository.findAllById(setIds).stream()
                .collect(Collectors.toMap(CardSet::getId, CardSet::getName));
    }

    private ProductResponse toResponse(Product product, List<ProductSku> skus, Map<UUID, String> setNames) {
        ProductResponse response = modelMapper.map(product, ProductResponse.class);
        fillSummary(response, skus, setName(setNames, product.getCardSetId()));
        return response;
    }

    private static String setName(Map<UUID, String> setNames, UUID cardSetId) {
        return cardSetId == null ? null : setNames.get(cardSetId);
    }

    private static void fillSummary(ProductResponse response, List<ProductSku> skus, String cardSetName) {
        response.setCardSetName(cardSetName);
        response.setMinPrice(skus.stream().map(ProductSku::getPrice).min(Comparator.naturalOrder()).orElse(null));
        response.setTotalStock(skus.stream().mapToLong(sku -> sku.getStockQty() == null ? 0 : sku.getStockQty()).sum());
    }
}
