package com.autodelovi.controller;

import com.autodelovi.dto.SpecialOrderRequest;
import com.autodelovi.dto.SpecialOrderResponse;
import com.autodelovi.model.SpecialOrder;
import com.autodelovi.service.SpecialOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/special-orders")
@RequiredArgsConstructor
public class SpecialOrderController {

    private final SpecialOrderService specialOrderService;

    @PostMapping
    public ResponseEntity<?> createSpecialOrder(@Valid @RequestBody SpecialOrderRequest request) {
        try {
            SpecialOrder order = specialOrderService.createSpecialOrder(request);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<SpecialOrder>> getAllSpecialOrders() {
        return ResponseEntity.ok(specialOrderService.getAllSpecialOrders());
    }

    @GetMapping("/my/{userId}")
    public ResponseEntity<List<SpecialOrder>> getMySpecialOrders(@PathVariable Long userId) {
        return ResponseEntity.ok(specialOrderService.getSpecialOrdersByUserId(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> respondToSpecialOrder(
            @PathVariable Long id,
            @Valid @RequestBody SpecialOrderResponse response) {
        try {
            SpecialOrder order = specialOrderService.respondToSpecialOrder(id, response);
            return ResponseEntity.ok(order);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
