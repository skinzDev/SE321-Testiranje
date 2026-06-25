package com.autodelovi.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SpecialOrderRequest {
    private Long userId;

    // Guest info
    private String guestEmail;
    private String guestName;
    private String guestPhone;

    @NotBlank
    private String carBrand;
    @NotBlank
    private String carModel;
    private String carYear;

    @NotBlank
    private String partDescription;
}
