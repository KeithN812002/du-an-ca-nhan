package com.fpt.bom.shop.entity;

import com.fpt.bom.shop.enums.CardRarity;
import com.fpt.bom.shop.enums.ProductType;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.enums.SealedType;
import com.fpt.core.persistence.entity.EntityBase;
import jakarta.persistence.*;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@EqualsAndHashCode(callSuper = false, onlyExplicitlyIncluded = true)
@Entity
@Table(name = "shp_product")
public class Product extends EntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    @EqualsAndHashCode.Include
    private UUID id;

    @Column(name = "code", length = 20, nullable = false, unique = true)
    private String code;

    @Enumerated(EnumType.STRING)
    @Column(name = "product_type", length = 20, nullable = false)
    private ProductType productType;

    @Column(name = "card_set_id")
    private UUID cardSetId;

    @Column(name = "name", length = 255, nullable = false)
    private String name;

    @Column(name = "card_number", length = 20)
    private String cardNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "rarity", length = 30)
    private CardRarity rarity;

    @Enumerated(EnumType.STRING)
    @Column(name = "sealed_type", length = 30)
    private SealedType sealedType;

    @Column(name = "image_url", length = 1000)
    private String imageUrl;

    @Column(name = "description", columnDefinition = "text")
    private String description;

    @Column(name = "is_featured", nullable = false)
    private Boolean isFeatured = Boolean.FALSE;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20, nullable = false)
    private PublishStatus status;
}
