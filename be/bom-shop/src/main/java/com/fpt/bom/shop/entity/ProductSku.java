package com.fpt.bom.shop.entity;

import com.fpt.bom.shop.enums.CardCondition;
import com.fpt.bom.shop.enums.CardLanguage;
import com.fpt.core.persistence.entity.EntityBase;
import jakarta.persistence.*;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@EqualsAndHashCode(callSuper = false, onlyExplicitlyIncluded = true)
@Entity
@Table(name = "shp_product_sku")
public class ProductSku extends EntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    @EqualsAndHashCode.Include
    private UUID id;

    @Column(name = "product_id", nullable = false)
    private UUID productId;

    @Enumerated(EnumType.STRING)
    @Column(name = "card_condition", length = 10, nullable = false)
    private CardCondition cardCondition;

    @Enumerated(EnumType.STRING)
    @Column(name = "language", length = 5, nullable = false)
    private CardLanguage language;

    @Column(name = "price", precision = 18, scale = 2, nullable = false)
    private BigDecimal price;

    @Column(name = "stock_qty", nullable = false)
    private Integer stockQty;
}
