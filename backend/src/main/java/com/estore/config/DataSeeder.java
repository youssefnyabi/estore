package com.estore.config;

import java.math.BigDecimal;

import com.estore.entity.Category;
import com.estore.entity.Brand;
import com.estore.entity.Product;
import com.estore.entity.Profile;
import com.estore.entity.Role;
import com.estore.entity.RoleEntity;
import com.estore.entity.User;
import com.estore.entity.UserStatus;
import com.estore.repository.BrandRepository;
import com.estore.repository.CategoryRepository;
import com.estore.repository.ProductRepository;
import com.estore.repository.ProfileRepository;
import com.estore.repository.RoleEntityRepository;
import com.estore.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedData(
        CategoryRepository categoryRepository,
        BrandRepository brandRepository,
        ProductRepository productRepository,
        UserRepository userRepository,
        ProfileRepository profileRepository,
        RoleEntityRepository roleEntityRepository,
        PasswordEncoder passwordEncoder
    ) {
        return args -> {
            roleEntityRepository.findByName("ROLE_CLIENT").orElseGet(() -> roleEntityRepository.save(new RoleEntity("ROLE_CLIENT")));
            roleEntityRepository.findByName("ROLE_ADMIN").orElseGet(() -> roleEntityRepository.save(new RoleEntity("ROLE_ADMIN")));

            if (userRepository.findByEmail("admin@estore.com").isEmpty()) {
                User admin = new User();
                admin.setFullName("Admin E-Store");
                admin.setFirstName("Admin");
                admin.setLastName("E-Store");
                admin.setEmail("admin@estore.com");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(Role.ADMIN);
                admin.setStatus(UserStatus.ACTIVE);
                admin.setActive(true);
                User savedAdmin = userRepository.save(admin);
                createProfile(profileRepository, savedAdmin, "0600000000", "Back-office E-Store", "Casablanca", "Maroc");
            }

            if (userRepository.findByEmail("client@estore.com").isEmpty()) {
                User client = new User();
                client.setFullName("Client Demo");
                client.setFirstName("Client");
                client.setLastName("Demo");
                client.setEmail("client@estore.com");
                client.setPassword(passwordEncoder.encode("client123"));
                client.setRole(Role.CUSTOMER);
                client.setStatus(UserStatus.ACTIVE);
                client.setActive(true);
                User savedClient = userRepository.save(client);
                createProfile(profileRepository, savedClient, "0611111111", "Quartier Maarif", "Casablanca", "Maroc");
            }

            if (categoryRepository.count() > 0) {
                return;
            }

            Category smartphones = categoryRepository.save(new Category("Smartphones", "smartphones", "Telephones 4G/5G et accessoires mobiles"));
            Category laptops = categoryRepository.save(new Category("Laptops", "laptops", "PC portables et stations de travail"));
            Category audio = categoryRepository.save(new Category("Casques et ecouteurs", "casques-ecouteurs", "Casques, ecouteurs et accessoires son"));
            Category gaming = categoryRepository.save(new Category("Gaming", "gaming", "Consoles et accessoires gaming"));

            Brand apple = brandRepository.save(new Brand("Apple", ""));
            Brand sony = brandRepository.save(new Brand("Sony", ""));
            Brand samsung = brandRepository.save(new Brand("Samsung", ""));

            Product laptop = new Product(
                "Laptop Nova 14",
                "Ultrabook leger avec processeur performant, 16 Go RAM et SSD rapide.",
                BigDecimal.valueOf(8990),
                12,
                "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80",
                true,
                laptops
            );
            laptop.setBrand(apple);
            laptop.setOldPrice(BigDecimal.valueOf(9990));
            laptop.setProcessor("Apple M2");
            laptop.setRam("16 Go");
            laptop.setCapacity("256 Go SSD");
            laptop.setScreenSize("13.6 pouces");
            laptop.setWarrantyDuration(12);
            laptop.setWarrantyType("Garantie constructeur");
            productRepository.save(laptop);

            Product headset = new Product(
                "Casque Pulse ANC",
                "Casque Bluetooth avec reduction de bruit et autonomie longue duree.",
                BigDecimal.valueOf(1290),
                30,
                "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
                true,
                audio
            );
            headset.setBrand(sony);
            headset.setColor("Noir");
            headset.setWarrantyDuration(12);
            headset.setWarrantyType("Garantie magasin");
            productRepository.save(headset);

            Product phone = new Product(
                "Galaxy S24",
                "Smartphone 5G avec ecran AMOLED, 8 Go RAM et camera haute resolution.",
                BigDecimal.valueOf(8490),
                8,
                "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80",
                true,
                smartphones
            );
            phone.setBrand(samsung);
            phone.setRam("8 Go");
            phone.setCapacity("256 Go");
            phone.setProcessor("Exynos");
            phone.setColor("Graphite");
            phone.setWarrantyDuration(12);
            phone.setWarrantyType("Garantie constructeur");
            productRepository.save(phone);

            Product console = new Product(
                "PlayStation 5",
                "Console de jeu nouvelle generation avec manette DualSense.",
                BigDecimal.valueOf(6840),
                5,
                "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=80",
                true,
                gaming
            );
            console.setBrand(sony);
            console.setWarrantyDuration(12);
            console.setWarrantyType("Garantie constructeur");
            productRepository.save(console);
        };
    }

    private void createProfile(
        ProfileRepository profileRepository,
        User user,
        String phone,
        String address,
        String city,
        String country
    ) {
        if (profileRepository.findByUserId(user.getId()).isPresent()) {
            return;
        }
        Profile profile = new Profile();
        profile.setUser(user);
        profile.setPhone(phone);
        profile.setAddress(address);
        profile.setCity(city);
        profile.setCountry(country);
        profileRepository.save(profile);
    }
}
