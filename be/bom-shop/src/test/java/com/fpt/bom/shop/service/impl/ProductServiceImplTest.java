package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.product.ProductCreateRequest;
import com.fpt.bom.shop.dto.product.ProductUpdateRequest;
import com.fpt.bom.shop.dto.product.SkuRequest;
import com.fpt.bom.shop.entity.Product;
import com.fpt.bom.shop.enums.CardCondition;
import com.fpt.bom.shop.enums.CardLanguage;
import com.fpt.bom.shop.enums.CardRarity;
import com.fpt.bom.shop.enums.ProductType;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.enums.SealedType;
import com.fpt.bom.shop.repository.CardSetRepository;
import com.fpt.bom.shop.repository.ProductRepository;
import com.fpt.bom.shop.repository.ProductSkuRepository;
import com.fpt.bom.shop.testsupport.ShopTestSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static com.fpt.bom.shop.testsupport.ShopTestSupport.assertErrorCode;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    private static final UUID CARD_SET_ID = UUID.randomUUID();

    @Mock
    private ProductRepository productRepository;
    @Mock
    private ProductSkuRepository skuRepository;
    @Mock
    private CardSetRepository cardSetRepository;

    private ProductServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new ProductServiceImpl(productRepository, skuRepository, cardSetRepository,
                ShopTestSupport.modelMapper());
    }

    @Test
    void singleCardRequiresRarity() {
        ProductCreateRequest request = single(sku(CardCondition.NM, CardLanguage.EN));
        request.setRarity(null);

        assertErrorCode("shop.product.single.required", () -> service.create(request));
        verify(productRepository, never()).save(any());
    }

    @Test
    void duplicateSkuVariantIsRejected() {
        when(cardSetRepository.existsById(CARD_SET_ID)).thenReturn(true);
        ProductCreateRequest request = single(sku(CardCondition.NM, CardLanguage.EN), sku(CardCondition.NM, CardLanguage.EN));

        assertErrorCode("shop.sku.duplicate", () -> service.create(request));
    }

    @Test
    void sealedProductRejectsCardCondition() {
        ProductCreateRequest request = sealed(sku(CardCondition.NM, CardLanguage.EN));

        assertErrorCode("shop.sku.condition.invalid", () -> service.create(request));
    }

    @Test
    void publishedProductCannotBeDeleted() {
        Product product = product(ProductType.SINGLE, PublishStatus.PUBLISHED);
        when(productRepository.findById(product.getId())).thenReturn(Optional.of(product));

        assertErrorCode("shop.delete.onlyDraft", () -> service.delete(product.getId()));
        verify(productRepository, never()).delete(any(Product.class));
    }

    @Test
    void draftProductIsDeletedWithItsSkus() {
        Product product = product(ProductType.SINGLE, PublishStatus.DRAFT);
        when(productRepository.findById(product.getId())).thenReturn(Optional.of(product));

        service.delete(product.getId());

        verify(skuRepository).deleteByProductId(product.getId());
        verify(productRepository).delete(product);
    }

    @Test
    void updateRejectsProductTypeChangeBeforeOtherValidation() {
        Product product = product(ProductType.SINGLE, PublishStatus.PUBLISHED);
        when(productRepository.findById(product.getId())).thenReturn(Optional.of(product));
        // A SINGLE -> SEALED switch without sealedType would also fail validation; the type error must win.
        ProductUpdateRequest request = new ProductUpdateRequest();
        request.setId(product.getId());
        request.setProductType(ProductType.SEALED);
        request.setName("Booster box");
        request.setSkus(List.of(sku(CardCondition.SEALED, CardLanguage.EN)));

        assertErrorCode("shop.product.type.immutable", () -> service.update(request));
        verify(productRepository, never()).save(any());
    }

    private static ProductCreateRequest single(SkuRequest... skus) {
        ProductCreateRequest request = new ProductCreateRequest();
        request.setProductType(ProductType.SINGLE);
        request.setCardSetId(CARD_SET_ID);
        request.setName("Pikachu");
        request.setCardNumber("025");
        request.setRarity(CardRarity.values()[0]);
        request.setStatus(PublishStatus.DRAFT);
        request.setSkus(List.of(skus));
        return request;
    }

    private static ProductCreateRequest sealed(SkuRequest... skus) {
        ProductCreateRequest request = new ProductCreateRequest();
        request.setProductType(ProductType.SEALED);
        request.setName("Booster box");
        request.setSealedType(SealedType.values()[0]);
        request.setStatus(PublishStatus.DRAFT);
        request.setSkus(List.of(skus));
        return request;
    }

    private static SkuRequest sku(CardCondition condition, CardLanguage language) {
        return new SkuRequest(null, condition, language, BigDecimal.valueOf(100_000), 5);
    }

    private static Product product(ProductType type, PublishStatus status) {
        Product product = new Product();
        product.setId(UUID.randomUUID());
        product.setProductType(type);
        product.setStatus(status);
        product.setName("Pikachu");
        return product;
    }
}
