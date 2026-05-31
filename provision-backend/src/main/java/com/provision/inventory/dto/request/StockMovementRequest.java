package com.provision.inventory.dto.request;

import com.provision.inventory.entity.StockMovement;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StockMovementRequest {
    @NotNull
    private Long productId;
    @NotNull
    private StockMovement.MovementType movementType;
    @NotNull @Min(1)
    private Integer quantity;
    private String referenceNo;
    private String remarks;
}
