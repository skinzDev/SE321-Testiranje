package com.autodelovi.service;

import com.autodelovi.dto.SpecialOrderRequest;
import com.autodelovi.dto.SpecialOrderResponse;
import com.autodelovi.model.SpecialOrder;
import com.autodelovi.model.SpecialOrderStatus;
import com.autodelovi.model.User;
import com.autodelovi.repository.SpecialOrderRepository;
import com.autodelovi.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SpecialOrderService {

    private final SpecialOrderRepository specialOrderRepository;
    private final UserRepository userRepository;

    public SpecialOrder createSpecialOrder(SpecialOrderRequest request) {
        SpecialOrder order = SpecialOrder.builder()
                .carBrand(request.getCarBrand())
                .carModel(request.getCarModel())
                .carYear(request.getCarYear())
                .partDescription(request.getPartDescription())
                .guestEmail(request.getGuestEmail())
                .guestName(request.getGuestName())
                .guestPhone(request.getGuestPhone())
                .status(SpecialOrderStatus.PENDING)
                .build();

        if (request.getUserId() != null) {
            User user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("Korisnik nije pronađen"));
            order.setUser(user);
        }

        return specialOrderRepository.save(order);
    }

    public List<SpecialOrder> getAllSpecialOrders() {
        return specialOrderRepository.findAll();
    }

    public List<SpecialOrder> getSpecialOrdersByUserId(Long userId) {
        return specialOrderRepository.findByUserId(userId);
    }

    public List<SpecialOrder> getSpecialOrdersByStatus(SpecialOrderStatus status) {
        return specialOrderRepository.findByStatus(status);
    }

    public SpecialOrder respondToSpecialOrder(Long id, SpecialOrderResponse response) {
        SpecialOrder order = specialOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Specijalna porudžbina nije pronađena"));

        order.setStatus(SpecialOrderStatus.valueOf(response.getStatus()));
        order.setAdminResponse(response.getAdminResponse());
        order.setEstimatedDelivery(response.getEstimatedDelivery());
        order.setPickupLocation(response.getPickupLocation());

        return specialOrderRepository.save(order);
    }
}
