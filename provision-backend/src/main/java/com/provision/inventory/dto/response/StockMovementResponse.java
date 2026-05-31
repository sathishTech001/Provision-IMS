package com.provision.inventory.dto.response;

import com.provision.inventory.entity.StockMovement;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class StockMovementResponse {
    private Long id;
    private Long productId;
    private String productName;
    private String productSku;
    private StockMovement.MovementType movementType;
    private Integer quantity;
    private String referenceNo;
    private String remarks;
    private String createdByName;
    private LocalDateTime createdAt;
}
