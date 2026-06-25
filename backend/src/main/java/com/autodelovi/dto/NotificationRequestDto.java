package com.autodelovi.dto;

import com.autodelovi.model.ContactMethod;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class NotificationRequestDto {
    private Long userId;
    @NotNull
    private Long productId;
    private String guestContact;
    @NotNull
    private ContactMethod contactMethod;
}
