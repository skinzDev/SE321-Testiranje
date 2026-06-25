package com.autodelovi.service;

import com.autodelovi.dto.CreateOrderRequest;
import com.autodelovi.model.*;
import com.autodelovi.repository.OrderRepository;
import com.autodelovi.repository.ProductRepository;
import com.autodelovi.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private OrderService orderService;

    private User testUser;
    private Product testProduct;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("testUser");
        testUser.setAddress("Test Adresa 123");

        testProduct = new Product();
        testProduct.setId(1L);
        testProduct.setName("Filter za ulje");
        testProduct.setPrice(1000.0);
        testProduct.setStockQuantity(10);
    }

    // 1. Uspešno kreiranje porudžbine
    @Test
    void testCreateOrder_Success() {
        // Arrange
        CreateOrderRequest request = new CreateOrderRequest();
        request.setUserId(1L);
        request.setPaymentMethod(PaymentMethod.CASH_ON_DELIVERY);

        CreateOrderRequest.OrderItemDto itemDto = new CreateOrderRequest.OrderItemDto();
        itemDto.setProductId(1L);
        itemDto.setQuantity(2);
        request.setItems(List.of(itemDto));

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Order createdOrder = orderService.createOrder(request);

        // Assert
        assertNotNull(createdOrder);
        assertEquals(OrderStatus.CREATED, createdOrder.getStatus()); // Koristimo CREATED iz enum-a koji odgovara početnom stanju
        assertEquals(testUser, createdOrder.getUser());
        assertEquals(1, createdOrder.getItems().size());
        assertEquals(8, testProduct.getStockQuantity()); // 10 - 2 = 8
        verify(productRepository, times(1)).save(testProduct);
        verify(orderRepository, times(1)).save(any(Order.class));
    }

    // 2. Pokušaj kreiranja porudžbine sa praznom korpom
    @Test
    void testCreateOrder_EmptyCart_ThrowsException() {
        // Arrange
        CreateOrderRequest request = new CreateOrderRequest();
        request.setUserId(1L);
        request.setItems(Collections.emptyList()); // Prazna korpa

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            orderService.createOrder(request);
        });

        assertEquals("Korpa je prazna", exception.getMessage());
        verify(orderRepository, never()).save(any());
    }

    // 3. Klijent ne postoji
    @Test
    void testCreateOrder_UserNotFound_ThrowsException() {
        // Arrange
        CreateOrderRequest request = new CreateOrderRequest();
        request.setUserId(99L); // Nepostojeći ID

        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            orderService.createOrder(request);
        });

        assertEquals("Korisnik nije pronađen", exception.getMessage());
        verify(productRepository, never()).findById(anyLong());
        verify(orderRepository, never()).save(any());
    }

    // 4. Jedan od artikala nije dostupan u traženoj količini
    @Test
    void testCreateOrder_InsufficientStock_ThrowsException() {
        // Arrange
        CreateOrderRequest request = new CreateOrderRequest();
        request.setUserId(1L);

        CreateOrderRequest.OrderItemDto itemDto = new CreateOrderRequest.OrderItemDto();
        itemDto.setProductId(1L);
        itemDto.setQuantity(15); // Traži više nego što ima na stanju (10)
        request.setItems(List.of(itemDto));

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            orderService.createOrder(request);
        });

        assertTrue(exception.getMessage().contains("Nedovoljna količina na stanju"));
        assertEquals(10, testProduct.getStockQuantity()); // Stanje se ne sme menjati
        verify(orderRepository, never()).save(any());
    }

    // 5. Tačno izračunavanje ukupne cene porudžbine
    @Test
    void testCreateOrder_CalculatesTotalPriceCorrectly() {
        // Arrange
        CreateOrderRequest request = new CreateOrderRequest();
        request.setUserId(1L);
        request.setPaymentMethod(PaymentMethod.CARD);

        // Artikal 1: 2 komada po 1000.0 = 2000.0
        CreateOrderRequest.OrderItemDto item1 = new CreateOrderRequest.OrderItemDto();
        item1.setProductId(1L);
        item1.setQuantity(2);

        // Artikal 2: 1 komad po 500.0 = 500.0
        Product product2 = new Product();
        product2.setId(2L);
        product2.setName("Sijalica");
        product2.setPrice(500.0);
        product2.setStockQuantity(5);

        CreateOrderRequest.OrderItemDto item2 = new CreateOrderRequest.OrderItemDto();
        item2.setProductId(2L);
        item2.setQuantity(1);

        request.setItems(List.of(item1, item2));

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(productRepository.findById(2L)).thenReturn(Optional.of(product2));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Order createdOrder = orderService.createOrder(request);

        // Assert
        assertEquals(2500.0, createdOrder.getTotalPrice(), 0.001); // 2000.0 + 500.0
    }

    // 6. Uspešna izmena statusa porudžbine
    @Test
    void testUpdateOrderStatus_Success() {
        // Arrange
        Order order = new Order();
        order.setId(1L);
        order.setStatus(OrderStatus.CREATED);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        Order updatedOrder = orderService.updateOrderStatus(1L, OrderStatus.PROCESSING);

        // Assert
        assertEquals(OrderStatus.PROCESSING, updatedOrder.getStatus());
        verify(orderRepository, times(1)).save(order);
    }

    // 7. Porudžbina nije pronađena prilikom promene statusa
    @Test
    void testUpdateOrderStatus_OrderNotFound_ThrowsException() {
        when(orderRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            orderService.updateOrderStatus(99L, OrderStatus.PROCESSING);
        });

        assertEquals("Porudžbina nije pronađena", exception.getMessage());
        verify(orderRepository, never()).save(any());
    }

    // 8. Nelegalna promena statusa već isporučene porudžbine
    @Test
    void testUpdateOrderStatus_AlreadyDelivered_ThrowsException() {
        Order order = new Order();
        order.setId(1L);
        order.setStatus(OrderStatus.DELIVERED);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            orderService.updateOrderStatus(1L, OrderStatus.CREATED);
        });

        assertEquals("Porudžbina je već isporučena i status se ne može menjati", exception.getMessage());
        verify(orderRepository, never()).save(any());
    }

    // 9. Nelegalna promena statusa već poništene porudžbine
    @Test
    void testUpdateOrderStatus_AlreadyCancelled_ThrowsException() {
        Order order = new Order();
        order.setId(1L);
        order.setStatus(OrderStatus.CANCELLED);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            orderService.updateOrderStatus(1L, OrderStatus.PROCESSING);
        });

        assertEquals("Porudžbina je poništena i status se ne može menjati", exception.getMessage());
        verify(orderRepository, never()).save(any());
    }

    // 10. Otkazivanje porudžbine vraća proizvode na stanje
    @Test
    void testUpdateOrderStatus_ToCancelled_RestoresStock() {
        Order order = new Order();
        order.setId(1L);
        order.setStatus(OrderStatus.CREATED);

        OrderItem orderItem = OrderItem.builder().product(testProduct).quantity(3).build();
        order.setItems(List.of(orderItem));

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        orderService.updateOrderStatus(1L, OrderStatus.CANCELLED);

        // Ocekujemo da se na stanje vrati 3 komada (10 + 3 = 13)
        assertEquals(13, testProduct.getStockQuantity());
        verify(productRepository, times(1)).save(testProduct);
        assertEquals(OrderStatus.CANCELLED, order.getStatus());
    }

    // 11. Pretraga porudžbina po statusu
    @Test
    void testGetOrdersByStatus() {
        Order order = new Order();
        order.setStatus(OrderStatus.PROCESSING);

        when(orderRepository.findByStatus(OrderStatus.PROCESSING)).thenReturn(List.of(order));

        List<Order> orders = orderService.getOrdersByStatus(OrderStatus.PROCESSING);

        assertEquals(1, orders.size());
        assertEquals(OrderStatus.PROCESSING, orders.get(0).getStatus());
        verify(orderRepository, times(1)).findByStatus(OrderStatus.PROCESSING);
    }

    // 12. Pretraga porudžbina po ID-u korisnika
    @Test
    void testGetOrdersByUserId() {
        Order order = new Order();
        order.setUser(testUser);

        when(orderRepository.findByUserId(1L)).thenReturn(List.of(order));

        List<Order> orders = orderService.getOrdersByUserId(1L);

        assertEquals(1, orders.size());
        assertEquals(testUser, orders.get(0).getUser());
        verify(orderRepository, times(1)).findByUserId(1L);
    }
}
