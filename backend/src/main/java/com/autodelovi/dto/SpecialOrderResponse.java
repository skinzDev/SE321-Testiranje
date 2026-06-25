package com.autodelovi.dto;

import lombok.Data;

@Data
public class SpecialOrderResponse {
    private Long id;
    private String status;
    private String adminResponse;
    private String estimatedDelivery;
    private String pickupLocation;
}
