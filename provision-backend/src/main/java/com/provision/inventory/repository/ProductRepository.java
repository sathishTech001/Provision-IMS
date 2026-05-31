package com.provision.inventory.repository;

import com.provision.inventory.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByIdAndIsDeletedFalse(Long id);
    boolean existsBySkuAndIsDeletedFalse(String sku);

    @Query("SELECT p FROM Product p WHERE p.isDeleted = false " +
           "AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "   OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "AND (:categoryId IS NULL OR p.category.id = :categoryId) " +
           "AND (:status IS NULL OR p.status = :status)")
    Page<Product> findAllWithFilters(
            @Param("search") String search,
            @Param("categoryId") Long categoryId,
            @Param("status") Product.Status status,
            Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.isDeleted = false AND p.stockQuantity <= p.reorderLevel AND p.stockQuantity > 0")
    List<Product> findLowStockProducts();

    @Query("SELECT p FROM Product p WHERE p.isDeleted = false AND p.stockQuantity = 0")
    List<Product> findOutOfStockProducts();

    long countByIsDeletedFalse();
    long countByIsDeletedFalseAndStockQuantityLessThanEqualAndStockQuantityGreaterThan(int reorderLevel, int zero);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.isDeleted = false AND p.stockQuantity = 0")
    long countOutOfStock();

    @Query("SELECT COUNT(DISTINCT p.category) FROM Product p WHERE p.isDeleted = false AND p.category IS NOT NULL")
    long countDistinctCategories();

    @Query("SELECT SUM(p.stockQuantity * p.sellingPrice) FROM Product p WHERE p.isDeleted = false")
    BigDecimal calculateTotalInventoryValue();

    @Query("SELECT p FROM Product p WHERE p.isDeleted = false AND p.stockQuantity <= p.reorderLevel")
    List<Product> findLowStockIncludingOutOfStock();

    @Query("SELECT COUNT(p) FROM Product p WHERE p.isDeleted = false AND p.stockQuantity <= p.reorderLevel AND p.stockQuantity > 0")
    long countLowStock();
}
