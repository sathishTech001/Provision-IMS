package com.provision.inventory.repository;

import com.provision.inventory.entity.StockMovement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {

    List<StockMovement> findByProductIdOrderByCreatedAtDesc(Long productId);

    @Query("SELECT sm FROM StockMovement sm WHERE " +
           "(:productId IS NULL OR sm.product.id = :productId) " +
           "AND (:type IS NULL OR sm.movementType = :type) " +
           "AND (:from IS NULL OR sm.createdAt >= :from) " +
           "AND (:to IS NULL OR sm.createdAt <= :to)")
    Page<StockMovement> findAllWithFilters(
            @Param("productId") Long productId,
            @Param("type") StockMovement.MovementType type,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            Pageable pageable);

    @Query("SELECT MONTH(sm.createdAt) as month, sm.movementType as type, SUM(sm.quantity) as total " +
           "FROM StockMovement sm WHERE YEAR(sm.createdAt) = :year " +
           "GROUP BY MONTH(sm.createdAt), sm.movementType ORDER BY MONTH(sm.createdAt)")
    List<Object[]> getMonthlyMovements(@Param("year") int year);

    @Query("SELECT sm FROM StockMovement sm WHERE sm.createdAt BETWEEN :from AND :to ORDER BY sm.createdAt DESC")
    List<StockMovement> findByDateRange(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);
}
