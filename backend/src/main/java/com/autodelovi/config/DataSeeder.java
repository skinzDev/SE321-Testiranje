package com.autodelovi.config;

import com.autodelovi.model.Product;
import com.autodelovi.model.Role;
import com.autodelovi.model.User;
import com.autodelovi.repository.ProductRepository;
import com.autodelovi.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    @Override
    public void run(String... args) {
        // Create admin if not exists
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .password("admin123")
                    .email("admin@autodelovi.rs")
                    .firstName("Admin")
                    .lastName("Sistem")
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin);
        }

        // Create a default employee if not exists
        if (!userRepository.existsByUsername("zaposleni1")) {
            User employee = User.builder()
                    .username("zaposleni1")
                    .password("zaposleni123")
                    .email("zaposleni@autodelovi.rs")
                    .firstName("Marko")
                    .lastName("Marković")
                    .role(Role.EMPLOYEE)
                    .build();
            userRepository.save(employee);
        }

        // Seed products if none exist
        if (productRepository.count() == 0) {
            seedProducts();
        }
    }

    private void seedProducts() {
        productRepository.save(Product.builder()
                .name("Kočione pločice - prednje")
                .description("Visokokvalitetne kočione pločice za prednje točkove. Keramički materijal za tiho kočenje i dug vek trajanja.")
                .category("Kočioni sistem")
                .brand("Brembo")
                .carBrand("Volkswagen")
                .carModel("Golf 7")
                .price(4500.00)
                .stockQuantity(25)
                .imageUrl("https://placehold.co/400x300?text=Kocione+Plocice")
                .build());

        productRepository.save(Product.builder()
                .name("Filter ulja")
                .description("Originalni filter ulja. Filtrira čestice i nečistoće iz motornog ulja.")
                .category("Filteri")
                .brand("Mann")
                .carBrand("BMW")
                .carModel("Serija 3 E90")
                .price(850.00)
                .stockQuantity(50)
                .imageUrl("https://placehold.co/400x300?text=Filter+Ulja")
                .build());

        productRepository.save(Product.builder()
                .name("Amortizerи - zadnji")
                .description("Gasni amortizeri za zadnju osovinu. Obezbeđuju stabilan i udoban hod vozila.")
                .category("Vešanje")
                .brand("Monroe")
                .carBrand("Audi")
                .carModel("A4 B8")
                .price(7200.00)
                .stockQuantity(10)
                .imageUrl("https://placehold.co/400x300?text=Amortizeri")
                .build());

        productRepository.save(Product.builder()
                .name("Alternator")
                .description("Alternator 14V 150A. Obezbeđuje stabilno napajanje električnog sistema vozila.")
                .category("Električni sistem")
                .brand("Bosch")
                .carBrand("Mercedes")
                .carModel("C klasa W204")
                .price(18500.00)
                .stockQuantity(5)
                .imageUrl("https://placehold.co/400x300?text=Alternator")
                .build());

        productRepository.save(Product.builder()
                .name("Set kvačila")
                .description("Komplet kvačila sa zamajcem. Uključuje pritisku ploču, lamelu i ležaj.")
                .category("Transmisija")
                .brand("LuK")
                .carBrand("Volkswagen")
                .carModel("Passat B6")
                .price(22000.00)
                .stockQuantity(3)
                .imageUrl("https://placehold.co/400x300?text=Kvacilo")
                .build());

        productRepository.save(Product.builder()
                .name("Svećice - set 4 kom")
                .description("Iridijumske svećice za benzinski motor. Duži vek trajanja i bolje paljenje.")
                .category("Motor")
                .brand("NGK")
                .carBrand("Toyota")
                .carModel("Corolla")
                .price(3200.00)
                .stockQuantity(40)
                .imageUrl("https://placehold.co/400x300?text=Svecice")
                .build());

        productRepository.save(Product.builder()
                .name("Vodena pumpa")
                .description("Vodena pumpa za sistem hlađenja motora. Sa zaptivkom.")
                .category("Hlađenje")
                .brand("SKF")
                .carBrand("Fiat")
                .carModel("Punto")
                .price(5500.00)
                .stockQuantity(0)
                .imageUrl("https://placehold.co/400x300?text=Vodena+Pumpa")
                .build());

        productRepository.save(Product.builder()
                .name("Disk kočnice - prednji")
                .description("Ventilirani diskovi za prednje kočnice. Bolji odvod toplote.")
                .category("Kočioni sistem")
                .brand("TRW")
                .carBrand("Opel")
                .carModel("Astra J")
                .price(6800.00)
                .stockQuantity(15)
                .imageUrl("https://placehold.co/400x300?text=Disk+Kocnice")
                .build());

        productRepository.save(Product.builder()
                .name("Filter vazduha")
                .description("Filter vazduha motora. Obezbeđuje čist vazduh za sagorevanje.")
                .category("Filteri")
                .brand("Mahle")
                .carBrand("Renault")
                .carModel("Clio 4")
                .price(1200.00)
                .stockQuantity(60)
                .imageUrl("https://placehold.co/400x300?text=Filter+Vazduha")
                .build());

        productRepository.save(Product.builder()
                .name("Zupčasti kaiš - set")
                .description("Set zupčastog kaiša sa rolerima i vodenom pumpom. Za zamenu na 120.000 km.")
                .category("Motor")
                .brand("Gates")
                .carBrand("Peugeot")
                .carModel("308")
                .price(12500.00)
                .stockQuantity(0)
                .imageUrl("https://placehold.co/400x300?text=Zupcasti+Kais")
                .build());
    }
}
