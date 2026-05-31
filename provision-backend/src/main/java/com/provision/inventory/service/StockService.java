package com.provision.inventory.service;

import com.provision.inventory.dto.request.StockMovementRequest;
import com.provision.inventory.dto.response.StockMovementResponse;
import com.provision.inventory.entity.*;
import com.provision.inventory.exception.BadRequestException;
import com.provision.inventory.exception.ResourceNotFoundException;
import com.provision.inventory.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StockService {

    private final StockMovementRepository movementRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    @Transactional
    public StockMovementResponse recordMovement(StockMovementRequest request) {
        Product product = productRepository.findByIdAndIsDeletedFalse(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", request.getProductId()));

        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElse(null);

        switch (request.getMovementType()) {
            case STOCK_IN -> product.setStockQuantity(product.getStockQuantity() + request.getQuantity());
            case STOCK_OUT -> {
                if (product.getStockQuantity() < request.getQuantity()) {
                    throw new BadRequestException("Insufficient stock. Available: " + product.getStockQuantity());
                }
                product.setStockQuantity(product.getStockQuantity() - request.getQuantity());
            }
            case ADJUSTMENT -> product.setStockQuantity(request.getQuantity());
            case DAMAGED -> {
                if (product.getStockQuantity() < request.getQuantity()) {
                    throw new BadRequestException("Cannot mark more damaged than available stock");
                }
                product.setStockQuantity(product.getStockQuantity() - request.getQuantity());
                product.setDamagedQuantity(product.getDamagedQuantity() + request.getQuantity());
            }
        }
        productRepository.save(product);

        StockMovement movement = StockMovement.builder()
                .product(product)
                .movementType(request.getMovementType())
                .quantity(request.getQuantity())
                .referenceNo(request.getReferenceNo())
                .remarks(request.getRemarks())
                .createdBy(user)
                .build();
        movement = movementRepository.save(movement);

        productService.addTimeline(product, request.getMovementType().name(),
                request.getMovementType().name() + " of " + request.getQuantity() + " units. " +
                (request.getRemarks() != null ? request.getRemarks() : ""));

        return toResponse(movement);
    }

    public Page<StockMovementResponse> getMovements(Long productId,
                                                     StockMovement.MovementType type,
                                                     LocalDateTime from, LocalDateTime to,
                                                     Pageable pageable) {
        return movementRepository.findAllWithFilters(productId, type, from, to, pageable)
                .map(this::toResponse);
    }

    public List<StockMovementResponse> getProductHistory(Long productId) {
        return movementRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    private StockMovementResponse toResponse(StockMovement m) {
        return StockMovementResponse.builder()
                .id(m.getId())
                .productId(m.getProduct().getId())
                .productName(m.getProduct().getName())
                .productSku(m.getProduct().getSku())
                .movementType(m.getMovementType())
                .quantity(m.getQuantity())
                .referenceNo(m.getReferenceNo())
                .remarks(m.getRemarks())
                .createdByName(m.getCreatedBy() != null ? m.getCreatedBy().getName() : "System")
                .createdAt(m.getCreatedAt())
                .build();
    }
}
