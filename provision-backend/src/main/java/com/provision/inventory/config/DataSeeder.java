package com.provision.inventory.config;

import com.provision.inventory.entity.*;
import com.provision.inventory.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            seedUsers();
            seedCategoriesAndSuppliers();
            seedProducts();
            log.info("✅ Seed data loaded successfully");
        }
    }

    private void seedUsers() {
        userRepository.save(User.builder()
                .name("Administrator").email("admin@provision.com")
                .password(passwordEncoder.encode("Admin@123"))
                .role(User.Role.ADMIN).isActive(true).build());
        userRepository.save(User.builder()
                .name("Inventory Manager").email("manager@provision.com")
                .password(passwordEncoder.encode("Manager@123"))
                .role(User.Role.MANAGER).isActive(true).build());
        userRepository.save(User.builder()
                .name("Staff Member").email("staff@provision.com")
                .password(passwordEncoder.encode("Staff@123"))
                .role(User.Role.STAFF).isActive(true).build());
    }

    private void seedCategoriesAndSuppliers() {
        categoryRepository.save(Category.builder().name("Electronics").description("Electronic devices and components").build());
        categoryRepository.save(Category.builder().name("Groceries").description("Food and grocery items").build());
        categoryRepository.save(Category.builder().name("Clothing").description("Apparel and fashion items").build());
        categoryRepository.save(Category.builder().name("Tools & Hardware").description("Tools and hardware supplies").build());
        categoryRepository.save(Category.builder().name("Stationery").description("Office and school stationery").build());

        supplierRepository.save(Supplier.builder().supplierName("TechSource Ltd").contactPerson("Raj Kumar")
                .phone("+91-9876543210").email("raj@techsource.com").address("Chennai, Tamil Nadu").build());
        supplierRepository.save(Supplier.builder().supplierName("Global Goods Co").contactPerson("Priya Singh")
                .phone("+91-8765432109").email("priya@globalgoods.com").address("Mumbai, Maharashtra").build());
        supplierRepository.save(Supplier.builder().supplierName("Fresh Supplies Pvt").contactPerson("Amit Patel")
                .phone("+91-7654321098").email("amit@freshsupplies.com").address("Ahmedabad, Gujarat").build());
    }

    private void seedProducts() {
        Category electronics = categoryRepository.findByNameContainingIgnoreCase("Electronics").get(0);
        Category groceries  = categoryRepository.findByNameContainingIgnoreCase("Groceries").get(0);
        Category clothing   = categoryRepository.findByNameContainingIgnoreCase("Clothing").get(0);
        Category tools      = categoryRepository.findByNameContainingIgnoreCase("Tools").get(0);
        Category stationery = categoryRepository.findByNameContainingIgnoreCase("Stationery").get(0);
        Supplier tech       = supplierRepository.findBySupplierNameContainingIgnoreCase("TechSource").get(0);
        Supplier global     = supplierRepository.findBySupplierNameContainingIgnoreCase("Global").get(0);
        Supplier fresh      = supplierRepository.findBySupplierNameContainingIgnoreCase("Fresh").get(0);

        productRepository.save(Product.builder().sku("ELEC-001").name("Wireless Headphones")
                .description("Premium noise-cancelling wireless headphones").category(electronics).brand("SoundMax")
                .supplier(tech).costPrice(new BigDecimal("1500")).sellingPrice(new BigDecimal("2499"))
                .stockQuantity(45).reorderLevel(10).status(Product.Status.ACTIVE).build());
        productRepository.save(Product.builder().sku("ELEC-002").name("USB-C Hub 7-in-1")
                .description("Multi-port USB-C hub with HDMI and card reader").category(electronics).brand("TechConnect")
                .supplier(tech).costPrice(new BigDecimal("800")).sellingPrice(new BigDecimal("1299"))
                .stockQuantity(8).reorderLevel(10).status(Product.Status.ACTIVE).build());
        productRepository.save(Product.builder().sku("ELEC-003").name("Mechanical Keyboard")
                .description("RGB mechanical gaming keyboard").category(electronics).brand("KeyPro")
                .supplier(tech).costPrice(new BigDecimal("2000")).sellingPrice(new BigDecimal("3499"))
                .stockQuantity(0).reorderLevel(5).status(Product.Status.ACTIVE).build());
        productRepository.save(Product.builder().sku("GROC-001").name("Basmati Rice 5kg")
                .description("Premium aged basmati rice").category(groceries).brand("GoldGrain")
                .supplier(fresh).costPrice(new BigDecimal("250")).sellingPrice(new BigDecimal("399"))
                .stockQuantity(120).reorderLevel(20).status(Product.Status.ACTIVE).build());
        productRepository.save(Product.builder().sku("GROC-002").name("Sunflower Oil 1L")
                .description("Refined sunflower cooking oil").category(groceries).brand("PureOil")
                .supplier(fresh).costPrice(new BigDecimal("110")).sellingPrice(new BigDecimal("165"))
                .stockQuantity(3).reorderLevel(15).status(Product.Status.ACTIVE).build());
        productRepository.save(Product.builder().sku("CLTH-001").name("Men's Polo T-Shirt")
                .description("Cotton polo t-shirt, multiple colors").category(clothing).brand("StyleWear")
                .supplier(global).costPrice(new BigDecimal("250")).sellingPrice(new BigDecimal("499"))
                .stockQuantity(60).reorderLevel(10).status(Product.Status.ACTIVE).build());
        productRepository.save(Product.builder().sku("TOOL-001").name("Cordless Drill 18V")
                .description("Powerful cordless drill with battery pack").category(tools).brand("DrillMaster")
                .supplier(tech).costPrice(new BigDecimal("3500")).sellingPrice(new BigDecimal("5499"))
                .stockQuantity(15).reorderLevel(5).status(Product.Status.ACTIVE).build());
        productRepository.save(Product.builder().sku("STAT-001").name("A4 Printer Paper 500 Sheets")
                .description("High-quality 80gsm A4 printer paper").category(stationery).brand("PaperMax")
                .supplier(global).costPrice(new BigDecimal("180")).sellingPrice(new BigDecimal("299"))
                .stockQuantity(200).reorderLevel(30).status(Product.Status.ACTIVE).build());
    }
}
