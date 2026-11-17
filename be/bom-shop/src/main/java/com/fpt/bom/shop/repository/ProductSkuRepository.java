package com.fpt.bom.shop.repository;

import com.fpt.bom.shop.entity.ProductSku;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface ProductSkuRepository extends JpaRepository<ProductSku, UUID> {

    List<ProductSku> findByProductIdOrderByCreatedDateAsc(UUID productId);

    List<ProductSku> findByProductIdIn(Collection<UUID> productIds);

    void deleteByProductId(UUID productId);

    /** Row-locks the SKUs (ordered by id to keep lock order stable) so concurrent orders cannot oversell. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from ProductSku s where s.id in :ids order by s.id")
    List<ProductSku> findAllByIdInForUpdate(@Param("ids") Collection<UUID> ids);
}
