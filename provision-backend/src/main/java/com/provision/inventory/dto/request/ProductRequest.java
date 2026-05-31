package com.provision.inventory.dto.request;

import com.provision.inventory.entity.Product;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductRequest {
    @NotBlank
    private String name;
    @NotBlank
    private String sku;
    private String description;
    private Long categoryId;
    private String brand;
    private Long supplierId;
    @NotNull @DecimalMin("0.0")
    private BigDecimal costPrice;
    @NotNull @DecimalMin("0.0")
    private BigDecimal sellingPrice;
    @NotNull @Min(0)
    private Integer stockQuantity;
    @NotNull @Min(0)
    private Integer reorderLevel;
    private Product.Status status;
}
