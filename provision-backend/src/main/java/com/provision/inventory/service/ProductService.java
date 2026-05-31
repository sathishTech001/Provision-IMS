package com.provision.inventory.service;

import com.provision.inventory.dto.request.ProductRequest;
import com.provision.inventory.dto.response.ProductResponse;
import com.provision.inventory.dto.response.TimelineResponse;
import com.provision.inventory.entity.*;
import com.provision.inventory.exception.BadRequestException;
import com.provision.inventory.exception.ResourceNotFoundException;
import com.provision.inventory.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final UserRepository userRepository;
    private final ProductTimelineRepository timelineRepository;

    public Page<ProductResponse> getProducts(String search, Long categoryId,
                                              Product.Status status, Pageable pageable) {
        return productRepository.findAllWithFilters(search, categoryId, status, pageable)
                .map(this::toResponse);
    }

    public ProductResponse getProduct(Long id) {
        return toResponse(findProductById(id));
    }

    public List<ProductResponse> getLowStockProducts() {
        return productRepository.findLowStockProducts().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<ProductResponse> getOutOfStockProducts() {
        return productRepository.findOutOfStockProducts().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        if (productRepository.existsBySkuAndIsDeletedFalse(request.getSku())) {
            throw new BadRequestException("SKU already exists: " + request.getSku());
        }
        Product product = buildProduct(new Product(), request);
        product = productRepository.save(product);
        addTimeline(product, "PRODUCT_CREATED", "Product created with SKU: " + product.getSku());
        return toResponse(product);
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = findProductById(id);
        buildProduct(product, request);
        product = productRepository.save(product);
        addTimeline(product, "PRODUCT_UPDATED", "Product information updated");
        return toResponse(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = findProductById(id);
        product.setIsDeleted(true);
        productRepository.save(product);
    }

    @Transactional
    public ProductResponse updateImage(Long id, String imageUrl) {
        Product product = findProductById(id);
        product.setImageUrl(imageUrl);
        product = productRepository.save(product);
        addTimeline(product, "IMAGE_UPDATED", "Product image updated");
        return toResponse(product);
    }

    public List<TimelineResponse> getProductTimeline(Long id) {
        return timelineRepository.findByProductIdOrderByCreatedAtDesc(id).stream()
                .map(t -> TimelineResponse.builder()
                        .id(t.getId())
                        .eventType(t.getEventType())
                        .description(t.getDescription())
                        .createdByName(t.getCreatedBy() != null ? t.getCreatedBy().getName() : "System")
                        .createdAt(t.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    private Product findProductById(Long id) {
        return productRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    private Product buildProduct(Product product, ProductRequest request) {
        product.setName(request.getName());
        product.setSku(request.getSku());
        product.setDescription(request.getDescription());
        product.setBrand(request.getBrand());
        product.setCostPrice(request.getCostPrice());
        product.setSellingPrice(request.getSellingPrice());
        product.setStockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0);
        product.setReorderLevel(request.getReorderLevel() != null ? request.getReorderLevel() : 10);
        product.setStatus(request.getStatus() != null ? request.getStatus() : Product.Status.ACTIVE);
        product.setIsDeleted(false);

        if (request.getCategoryId() != null) {
            product.setCategory(categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId())));
        }
        if (request.getSupplierId() != null) {
            product.setSupplier(supplierRepository.findById(request.getSupplierId())
                    .orElseThrow(() -> new ResourceNotFoundException("Supplier", request.getSupplierId())));
        }
        return product;
    }

    void addTimeline(Product product, String eventType, String description) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElse(null);
        ProductTimeline timeline = ProductTimeline.builder()
                .product(product)
                .eventType(eventType)
                .description(description)
                .createdBy(user)
                .build();
        timelineRepository.save(timeline);
    }

    public ProductResponse toResponse(Product p) {
        return ProductResponse.builder()
                .id(p.getId())
                .sku(p.getSku())
                .name(p.getName())
                .description(p.getDescription())
                .categoryId(p.getCategory() != null ? p.getCategory().getId() : null)
                .categoryName(p.getCategory() != null ? p.getCategory().getName() : null)
                .brand(p.getBrand())
                .supplierId(p.getSupplier() != null ? p.getSupplier().getId() : null)
                .supplierName(p.getSupplier() != null ? p.getSupplier().getSupplierName() : null)
                .costPrice(p.getCostPrice())
                .sellingPrice(p.getSellingPrice())
                .stockQuantity(p.getStockQuantity())
                .reorderLevel(p.getReorderLevel())
                .damagedQuantity(p.getDamagedQuantity())
                .reservedQuantity(p.getReservedQuantity())
                .imageUrl(p.getImageUrl())
                .status(p.getStatus())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }
}
