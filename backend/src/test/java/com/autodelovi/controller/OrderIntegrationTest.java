package com.autodelovi.controller;

import com.autodelovi.dto.CreateOrderRequest;
import com.autodelovi.dto.RegisterRequest;
import com.autodelovi.model.*;
import com.autodelovi.repository.OrderRepository;
import com.autodelovi.repository.ProductRepository;
import com.autodelovi.repository.UserRepository;
import com.autodelovi.security.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
public class OrderIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private User clientUser;
    private User employeeUser;
    private Product testProduct;
    private String clientToken;
    private String employeeToken;

    @BeforeEach
    void setUp() {
        orderRepository.deleteAll();
        userRepository.deleteAll();
        productRepository.deleteAll();

        // 1. & 2. Kreiranje i prijavljivanje klijenta / zaposlenog i dobijanje JWT tokena
        clientUser = new User();
        clientUser.setUsername("testklijent");
        clientUser.setPassword("password123");
        clientUser.setRole(Role.CLIENT);
        clientUser.setFirstName("Pera");
        clientUser.setLastName("Peric");
        clientUser.setAddress("Klijentova adresa 1");
        userRepository.save(clientUser);

        employeeUser = new User();
        employeeUser.setUsername("zaposleni1");
        employeeUser.setPassword("pass");
        employeeUser.setRole(Role.EMPLOYEE);
        employeeUser.setFirstName("Zika");
        employeeUser.setLastName("Zikic");
        userRepository.save(employeeUser);

        clientToken = jwtUtil.generateToken(clientUser);
        employeeToken = jwtUtil.generateToken(employeeUser);

        // Dodavanje artikla u bazu
        testProduct = new Product();
        testProduct.setName("Kocione plocice");
        testProduct.setBrand("Bosch");
        testProduct.setPrice(3500.0);
        testProduct.setStockQuantity(10);
        testProduct.setCategory("Kocioni sistem");
        testProduct = productRepository.save(testProduct);
    }

    // Test 1 — Uspešno kreiranje porudžbine
    @Test
    void testCreateOrder_Success() throws Exception {
        CreateOrderRequest request = new CreateOrderRequest();
        request.setUserId(clientUser.getId());
        request.setPaymentMethod(PaymentMethod.CARD);
        
        CreateOrderRequest.OrderItemDto itemDto = new CreateOrderRequest.OrderItemDto();
        itemDto.setProductId(testProduct.getId());
        itemDto.setQuantity(2);
        request.setItems(List.of(itemDto));

        MvcResult result = mockMvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + clientToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CREATED"))
                .andExpect(jsonPath("$.totalPrice").value(7000.0))
                .andReturn();

        // Provera u bazi (promena količine)
        Product updatedProduct = productRepository.findById(testProduct.getId()).get();
        assertEquals(8, updatedProduct.getStockQuantity()); // 10 - 2 = 8

        Order createdOrder = orderRepository.findAll().get(0);
        assertEquals(OrderStatus.CREATED, createdOrder.getStatus());
    }

    // Test 2 — Poručivanje artikla koji nije na stanju
    @Test
    void testCreateOrder_OutOfStock() throws Exception {
        CreateOrderRequest request = new CreateOrderRequest();
        request.setUserId(clientUser.getId());
        request.setPaymentMethod(PaymentMethod.CARD);
        
        CreateOrderRequest.OrderItemDto itemDto = new CreateOrderRequest.OrderItemDto();
        itemDto.setProductId(testProduct.getId());
        itemDto.setQuantity(50); // Na stanju je samo 10
        request.setItems(List.of(itemDto));

        mockMvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + clientToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Nedovoljna količina na stanju za: Kocione plocice"));

        // Provera da se stanje zaliha nije promenilo i da porudžbina nije kreirana
        Product unchangedProduct = productRepository.findById(testProduct.getId()).get();
        assertEquals(10, unchangedProduct.getStockQuantity());
        assertEquals(0, orderRepository.count());
    }

    // Test 3 — Neautorizovan pristup
    @Test
    void testUnauthorizedAccess_ToEmployeeEndpoint() throws Exception {
        // Klijent kreira porudžbinu prvo
        Order order = new Order();
        order.setStatus(OrderStatus.CREATED);
        order.setTotalPrice(1000.0);
        order.setPaymentMethod(PaymentMethod.CARD);
        order = orderRepository.save(order);

        Map<String, String> body = Map.of("status", "PROCESSING");

        // Klijent pokusava da promeni status (namenjeno samo zaposlenima / adminima)
        mockMvc.perform(put("/api/orders/" + order.getId() + "/status")
                .header("Authorization", "Bearer " + clientToken) // JWT klijenta (Role.CLIENT)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isForbidden()); // 403 Očekivano
    }

    // Test 4 — Promena statusa porudžbine
    @Test
    void testChangeOrderStatus_SuccessAndInvalidTransition() throws Exception {
        // Setup: kreirana porudzbina
        Order order = new Order();
        order.setStatus(OrderStatus.CREATED);
        order.setTotalPrice(1000.0);
        order.setPaymentMethod(PaymentMethod.CARD);
        order = orderRepository.save(order);

        // 1. CREATED -> PROCESSING
        Map<String, String> bodyProcessing = Map.of("status", "PROCESSING");
        mockMvc.perform(put("/api/orders/" + order.getId() + "/status")
                .header("Authorization", "Bearer " + employeeToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(bodyProcessing)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PROCESSING"));

        // 2. PROCESSING -> SHIPPED
        Map<String, String> bodyShipped = Map.of("status", "SHIPPED");
        mockMvc.perform(put("/api/orders/" + order.getId() + "/status")
                .header("Authorization", "Bearer " + employeeToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(bodyShipped)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHIPPED"));

        // 3. SHIPPED -> DELIVERED
        Map<String, String> bodyDelivered = Map.of("status", "DELIVERED");
        mockMvc.perform(put("/api/orders/" + order.getId() + "/status")
                .header("Authorization", "Bearer " + employeeToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(bodyDelivered)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DELIVERED"));

        // 4. Nedozvoljeno DELIVERED -> CREATED
        Map<String, String> bodyCreated = Map.of("status", "CREATED");
        mockMvc.perform(put("/api/orders/" + order.getId() + "/status")
                .header("Authorization", "Bearer " + employeeToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(bodyCreated)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Porudžbina je već isporučena i status se ne može menjati"));
    }
}
