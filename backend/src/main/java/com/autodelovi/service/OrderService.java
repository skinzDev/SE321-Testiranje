package com.autodelovi.service;

import com.autodelovi.dto.CreateOrderRequest;
import com.autodelovi.model.*;
import com.autodelovi.repository.OrderRepository;
import com.autodelovi.repository.ProductRepository;
import com.autodelovi.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional
    public Order createOrder(CreateOrderRequest request) {
        Order order = new Order();

        // Set user or guest info
        if (request.getUserId() != null) {
            User user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("Korisnik nije pronađen"));
            order.setUser(user);
            order.setShippingAddress(request.getShippingAddress() != null ?
                    request.getShippingAddress() : user.getAddress());
        } else {
            order.setGuestEmail(request.getGuestEmail());
            order.setGuestPhone(request.getGuestPhone());
            order.setGuestName(request.getGuestName());
            order.setGuestAddress(request.getGuestAddress());
            order.setShippingAddress(request.getGuestAddress());
        }

        order.setPaymentMethod(request.getPaymentMethod());
        order.setStatus(OrderStatus.CREATED);

        double totalPrice = 0;

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new RuntimeException("Korpa je prazna");
        }

        for (CreateOrderRequest.OrderItemDto itemDto : request.getItems()) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new RuntimeException("Artikal nije pronađen: " + itemDto.getProductId()));

            if (product.getStockQuantity() < itemDto.getQuantity()) {
                throw new RuntimeException("Nedovoljna količina na stanju za: " + product.getName());
            }

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemDto.getQuantity())
                    .priceAtPurchase(product.getPrice())
                    .build();

            order.getItems().add(orderItem);
            totalPrice += product.getPrice() * itemDto.getQuantity();

            // Reduce stock
            product.setStockQuantity(product.getStockQuantity() - itemDto.getQuantity());
            productRepository.save(product);
        }

        order.setTotalPrice(totalPrice);
        return orderRepository.save(order);
    }

    public List<Order> getOrdersByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    public Order updateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Porudžbina nije pronađena"));

        if (order.getStatus() == OrderStatus.DELIVERED && newStatus != OrderStatus.DELIVERED) {
            throw new RuntimeException("Porudžbina je već isporučena i status se ne može menjati");
        }

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException("Porudžbina je poništena i status se ne može menjati");
        }

        // If cancelling, restore stock
        if (newStatus == OrderStatus.CANCELLED && order.getStatus() != OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                Product product = item.getProduct();
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                productRepository.save(product);
            }
        }

        order.setStatus(newStatus);
        return orderRepository.save(order);
    }
}
