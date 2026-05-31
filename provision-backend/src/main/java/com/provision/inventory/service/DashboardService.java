package com.provision.inventory.service;

import com.provision.inventory.dto.response.DashboardStatsResponse;
import com.provision.inventory.entity.Product;
import com.provision.inventory.repository.CategoryRepository;
import com.provision.inventory.repository.ProductRepository;
import com.provision.inventory.repository.StockMovementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Month;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final StockMovementRepository stockMovementRepository;

    public DashboardStatsResponse getStats() {
        long total = productRepository.countByIsDeletedFalse();
        long lowStock = productRepository.countLowStock();
        long outOfStock = productRepository.countOutOfStock();
        long totalCategories = productRepository.countDistinctCategories();
        BigDecimal inventoryValue = productRepository.calculateTotalInventoryValue();

        // Category distribution
        List<DashboardStatsResponse.CategoryDistribution> catDist = categoryRepository.findAll().stream()
                .map(c -> {
                    long count = c.getProducts() != null
                            ? c.getProducts().stream().filter(p -> !p.getIsDeleted()).count() : 0;
                    return DashboardStatsResponse.CategoryDistribution.builder()
                            .category(c.getName()).count(count).build();
                })
                .filter(d -> d.getCount() > 0)
                .collect(Collectors.toList());

        // Monthly movements for current year
        int year = java.time.LocalDate.now().getYear();
        List<Object[]> raw = stockMovementRepository.getMonthlyMovements(year);
        List<DashboardStatsResponse.MonthlyMovement> monthly = buildMonthlyMovements(raw);

        return DashboardStatsResponse.builder()
                .totalProducts(total)
                .lowStockProducts(lowStock)
                .outOfStockProducts(outOfStock)
                .totalCategories(totalCategories)
                .totalInventoryValue(inventoryValue != null ? inventoryValue : BigDecimal.ZERO)
                .categoryDistribution(catDist)
                .monthlyMovements(monthly)
                .build();
    }

    private List<DashboardStatsResponse.MonthlyMovement> buildMonthlyMovements(List<Object[]> raw) {
        Map<Integer, DashboardStatsResponse.MonthlyMovement> map = new java.util.LinkedHashMap<>();
        for (int i = 1; i <= 12; i++) {
            map.put(i, DashboardStatsResponse.MonthlyMovement.builder()
                    .month(i).monthName(Month.of(i).name().substring(0, 3))
                    .stockIn(0L).stockOut(0L).build());
        }
        for (Object[] row : raw) {
            int month = ((Number) row[0]).intValue();
            String type = row[1].toString();
            long qty = ((Number) row[2]).longValue();
            DashboardStatsResponse.MonthlyMovement m = map.get(month);
            if ("STOCK_IN".equals(type)) m.setStockIn(qty);
            else if ("STOCK_OUT".equals(type)) m.setStockOut(qty);
        }
        return new ArrayList<>(map.values());
    }
}
