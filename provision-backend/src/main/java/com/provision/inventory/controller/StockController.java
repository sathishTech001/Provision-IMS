package com.provision.inventory.controller;

import com.provision.inventory.dto.request.StockMovementRequest;
import com.provision.inventory.dto.response.StockMovementResponse;
import com.provision.inventory.entity.StockMovement;
import com.provision.inventory.service.StockService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/stock")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;

    @PostMapping("/movement")
    public ResponseEntity<StockMovementResponse> recordMovement(@Valid @RequestBody StockMovementRequest request) {
        return ResponseEntity.ok(stockService.recordMovement(request));
    }

    @GetMapping("/movements")
    public ResponseEntity<Page<StockMovementResponse>> getMovements(
            @RequestParam(required = false) Long productId,
            @RequestParam(required = false) StockMovement.MovementType type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(stockService.getMovements(productId, type, from, to,
                PageRequest.of(page, size, Sort.by("createdAt").descending())));
    }

    @GetMapping("/history/{productId}")
    public ResponseEntity<List<StockMovementResponse>> getProductHistory(@PathVariable Long productId) {
        return ResponseEntity.ok(stockService.getProductHistory(productId));
    }
}
