package com.autodelovi.dto;

import com.autodelovi.model.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class CreateOrderRequest {
    private Long userId;

    // Guest info
    private String guestEmail;
    private String guestPhone;
    private String guestName;
    private String guestAddress;

    private String shippingAddress;

    @NotNull
    private PaymentMethod paymentMethod;

    @NotNull
    private List<OrderItemDto> items;

    @Data
    public static class OrderItemDto {
        @NotNull
        private Long productId;
        @NotNull
        private Integer quantity;
    }
}
