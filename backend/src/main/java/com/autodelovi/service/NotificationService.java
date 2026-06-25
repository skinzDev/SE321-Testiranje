package com.autodelovi.service;

import com.autodelovi.dto.NotificationRequestDto;
import com.autodelovi.model.NotificationRequest;
import com.autodelovi.model.Product;
import com.autodelovi.model.User;
import com.autodelovi.repository.NotificationRequestRepository;
import com.autodelovi.repository.ProductRepository;
import com.autodelovi.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRequestRepository notificationRequestRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public NotificationRequest createNotificationRequest(NotificationRequestDto dto) {
        Product product = productRepository.findById(dto.getProductId())
                .orElseThrow(() -> new RuntimeException("Artikal nije pronađen"));

        if (product.getStockQuantity() != null && product.getStockQuantity() > 0) {
            throw new RuntimeException("Artikal je trenutno na stanju, nema potrebe za obaveštenjem");
        }

        NotificationRequest request = NotificationRequest.builder()
                .product(product)
                .contactMethod(dto.getContactMethod())
                .guestContact(dto.getGuestContact())
                .notified(false)
                .build();

        if (dto.getUserId() != null) {
            User user = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new RuntimeException("Korisnik nije pronađen"));
            request.setUser(user);
        }

        return notificationRequestRepository.save(request);
    }
}
