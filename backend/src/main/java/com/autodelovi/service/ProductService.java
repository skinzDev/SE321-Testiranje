package com.autodelovi.service;

import com.autodelovi.model.Product;
import com.autodelovi.repository.NotificationRequestRepository;
import com.autodelovi.repository.ProductRepository;
import com.autodelovi.model.NotificationRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final NotificationRequestRepository notificationRequestRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Artikal nije pronađen"));
    }

    public List<Product> searchProducts(String search, String category, String brand, String carBrand) {
        return productRepository.searchProducts(search, category, brand, carBrand);
    }

    public Product createProduct(Product product) {
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product updatedProduct) {
        Product existing = getProductById(id);
        existing.setName(updatedProduct.getName());
        existing.setDescription(updatedProduct.getDescription());
        existing.setCategory(updatedProduct.getCategory());
        existing.setBrand(updatedProduct.getBrand());
        existing.setCarBrand(updatedProduct.getCarBrand());
        existing.setCarModel(updatedProduct.getCarModel());
        existing.setPrice(updatedProduct.getPrice());
        existing.setImageUrl(updatedProduct.getImageUrl());

        // Check if product was out of stock and now restocked
        boolean wasOutOfStock = existing.getStockQuantity() != null && existing.getStockQuantity() == 0;
        existing.setStockQuantity(updatedProduct.getStockQuantity());

        Product saved = productRepository.save(existing);

        // If product was restocked, mark notification requests as notified
        if (wasOutOfStock && saved.getStockQuantity() != null && saved.getStockQuantity() > 0) {
            List<NotificationRequest> requests = notificationRequestRepository
                    .findByProductIdAndNotifiedFalse(id);
            for (NotificationRequest req : requests) {
                req.setNotified(true);
                notificationRequestRepository.save(req);
            }
        }

        return saved;
    }

    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new RuntimeException("Artikal nije pronađen");
        }
        productRepository.deleteById(id);
    }

    public Map<String, List<String>> getFilterOptions() {
        Map<String, List<String>> filters = new HashMap<>();
        filters.put("categories", productRepository.findAllCategories());
        filters.put("brands", productRepository.findAllBrands());
        filters.put("carBrands", productRepository.findAllCarBrands());
        return filters;
    }
}
