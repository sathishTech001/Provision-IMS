package com.provision.inventory.dto.response;

import com.provision.inventory.entity.Product;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ProductResponse {
    private Long id;
    private String sku;
    private String name;
    private String description;
    private Long categoryId;
    private String categoryName;
    private String brand;
    private Long supplierId;
    private String supplierName;
    private BigDecimal costPrice;
    private BigDecimal sellingPrice;
    private Integer stockQuantity;
    private Integer reorderLevel;
    private Integer damagedQuantity;
    private Integer reservedQuantity;
    private String imageUrl;
    private Product.Status status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
