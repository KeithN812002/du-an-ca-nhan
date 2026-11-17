package com.fpt.bom.shop.repository;

import com.fpt.bom.shop.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, UUID> {

    List<OrderItem> findByOrderIdOrderByCreatedDateAsc(UUID orderId);

    interface ItemCountView {
        UUID getOrderId();

        Long getItemCount();
    }

    @Query("""
            select i.orderId as orderId, count(i) as itemCount
            from OrderItem i
            where i.orderId in :orderIds
            group by i.orderId
            """)
    List<ItemCountView> countByOrderIds(@Param("orderIds") Collection<UUID> orderIds);
}
