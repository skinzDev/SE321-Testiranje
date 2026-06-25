package com.autodelovi.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "special_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpecialOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id")
    private User user;

    // For guests
    private String guestEmail;
    private String guestName;
    private String guestPhone;

    @NotBlank
    private String carBrand;

    @NotBlank
    private String carModel;

    private String carYear;

    @NotBlank
    @Column(length = 2000)
    private String partDescription;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private SpecialOrderStatus status = SpecialOrderStatus.PENDING;

    @Column(length = 2000)
    private String adminResponse;

    private String estimatedDelivery;

    private String pickupLocation;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
