package com.fpt.bom.shop.repository;

import com.fpt.bom.shop.entity.CardSet;
import com.fpt.core.common.enums.StatusBasic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CardSetRepository extends JpaRepository<CardSet, UUID>, JpaSpecificationExecutor<CardSet> {

    boolean existsByCodeIgnoreCase(String code);


    List<CardSet> findByStatusOrderByNameAsc(StatusBasic status);

    @Query("""
            select cs from CardSet cs
            where cs.status = com.fpt.core.common.enums.StatusBasic.ACTIVE
              and exists (select 1 from Product p
                          where p.cardSetId = cs.id
                            and p.status = com.fpt.bom.shop.enums.PublishStatus.PUBLISHED)
            order by cs.name asc
            """)
    List<CardSet> findActiveWithPublishedProducts();
}
