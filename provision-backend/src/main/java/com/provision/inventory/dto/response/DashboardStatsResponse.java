package com.provision.inventory.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardStatsResponse {
    private long totalProducts;
    private long lowStockProducts;
    private long outOfStockProducts;
    private long totalCategories;
    private BigDecimal totalInventoryValue;
    private List<CategoryDistribution> categoryDistribution;
    private List<MonthlyMovement> monthlyMovements;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class CategoryDistribution {
        private String category;
        private long count;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class MonthlyMovement {
        private int month;
        private String monthName;
        private long stockIn;
        private long stockOut;
    }
}
