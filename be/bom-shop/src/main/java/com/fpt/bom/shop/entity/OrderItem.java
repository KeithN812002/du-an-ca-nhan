package com.fpt.bom.shop.entity;

import com.fpt.bom.shop.enums.OrderItemType;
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
@Table(name = "shp_order_item")
public class OrderItem extends EntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    @EqualsAndHashCode.Include
    private UUID id;

    @Column(name = "order_id", nullable = false)
    private UUID orderId;

    @Enumerated(EnumType.STRING)
    @Column(name = "item_type", length = 10, nullable = false)
    private OrderItemType itemType;

    @Column(name = "sku_id")
    private UUID skuId;

    @Column(name = "course_id")
    private UUID courseId;

    @Column(name = "item_name", length = 255, nullable = false)
    private String itemName;

    @Column(name = "item_detail", length = 255)
    private String itemDetail;

    @Column(name = "image_url", length = 1000)
    private String imageUrl;

    @Column(name = "unit_price", precision = 18, scale = 2, nullable = false)
    private BigDecimal unitPrice;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "line_total", precision = 18, scale = 2, nullable = false)
    private BigDecimal lineTotal;
}
