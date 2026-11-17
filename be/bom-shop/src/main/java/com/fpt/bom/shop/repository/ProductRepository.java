package com.fpt.bom.shop.repository;

import com.fpt.bom.shop.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID>, JpaSpecificationExecutor<Product> {

    @Query(value = "SELECT nextval('shp_product_seq')", nativeQuery = true)
    Long getNextSequenceId();

    boolean existsByCardSetId(UUID cardSetId);

    interface CardSetCountView {
        UUID getCardSetId();

        Long getProductCount();
    }

    @Query("""
            select p.cardSetId as cardSetId, count(p) as productCount
            from Product p
            where p.cardSetId in :cardSetIds
            group by p.cardSetId
            """)
    List<CardSetCountView> countByCardSetIds(@Param("cardSetIds") Collection<UUID> cardSetIds);
}
