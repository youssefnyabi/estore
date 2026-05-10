package com.estore.service;

import java.util.List;

import com.estore.dto.CategoryDto;
import com.estore.dto.CategoryRequest;
import com.estore.dto.ProductDto;
import com.estore.dto.ProductRequest;
import com.estore.dto.UpdateStockRequest;
import com.estore.entity.Brand;
import com.estore.entity.Category;
import com.estore.entity.Product;
import com.estore.entity.ProductCondition;
import com.estore.exception.ApiException;
import com.estore.repository.BrandRepository;
import com.estore.repository.CategoryRepository;
import com.estore.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final BrandRepository brandRepository;

    public CatalogService(CategoryRepository categoryRepository, ProductRepository productRepository, BrandRepository brandRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.brandRepository = brandRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> findCategories() {
        return categoryRepository.findAll().stream().map(this::toCategoryDto).toList();
    }

    @Transactional
    public CategoryDto createCategory(CategoryRequest request) {
        Category category = new Category(request.name(), request.slug(), request.description());
        category.setImage(request.image());
        return toCategoryDto(categoryRepository.save(category));
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Categorie introuvable"));
        category.setName(request.name());
        category.setSlug(request.slug());
        category.setDescription(request.description());
        category.setImage(request.image());
        return toCategoryDto(categoryRepository.save(category));
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Categorie introuvable"));
        if (productRepository.existsByCategoryId(id)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Impossible de supprimer une categorie qui contient des produits");
        }
        categoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> findProducts(Long categoryId, String search, boolean admin) {
        List<Product> products;
        if (categoryId != null) {
            products = productRepository.findByCategoryIdAndActiveTrue(categoryId);
        } else if (search != null && !search.isBlank()) {
            products = productRepository.findByNameContainingIgnoreCaseAndActiveTrue(search);
        } else if (admin) {
            products = productRepository.findAll();
        } else {
            products = productRepository.findByActiveTrue();
        }
        return products.stream().map(this::toProductDto).toList();
    }

    @Transactional(readOnly = true)
    public ProductDto findProduct(Long id) {
        return toProductDto(getProduct(id));
    }

    @Transactional
    public ProductDto createProduct(ProductRequest request) {
        Product product = new Product();
        applyProductRequest(product, request);
        return toProductDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductRequest request) {
        Product product = getProduct(id);
        applyProductRequest(product, request);
        return toProductDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateStock(Long id, UpdateStockRequest request) {
        Product product = getProduct(id);
        product.setStock(request.stock());
        return toProductDto(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProduct(id);
        productRepository.delete(product);
    }

    Product getProduct(Long id) {
        return productRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Produit introuvable"));
    }

    private void applyProductRequest(Product product, ProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Categorie introuvable"));

        product.setName(request.name());
        product.setShortDescription(request.shortDescription());
        product.setDescription(request.description());
        product.setFullDescription(request.fullDescription());
        product.setPrice(request.price());
        product.setOldPrice(request.oldPrice());
        product.setStock(request.stock());
        product.setMinStockQuantity(request.minStockQuantity() == null ? 3 : request.minStockQuantity());
        product.setImageUrl(request.imageUrl());
        product.setActive(request.active() == null || request.active());
        product.setCategory(category);
        product.setBrand(resolveBrand(request.brandId()));
        product.setModel(request.model());
        product.setCondition(parseCondition(request.condition()));
        product.setWarrantyDuration(request.warrantyDuration());
        product.setWarrantyType(request.warrantyType());
        product.setPromotion(Boolean.TRUE.equals(request.promotion()));
        product.setColor(request.color());
        product.setCapacity(request.capacity());
        product.setRam(request.ram());
        product.setProcessor(request.processor());
        product.setScreenSize(request.screenSize());
        product.setSerialNumber(request.serialNumber());
        product.setImei(request.imei());
    }

    private CategoryDto toCategoryDto(Category category) {
        return new CategoryDto(category.getId(), category.getName(), category.getSlug(), category.getDescription(), category.getImage());
    }

    ProductDto toProductDto(Product product) {
        return new ProductDto(
            product.getId(),
            product.getName(),
            product.getShortDescription(),
            product.getDescription(),
            product.getFullDescription(),
            product.getPrice(),
            product.getOldPrice(),
            product.getStock(),
            product.getMinStockQuantity(),
            product.getImageUrl(),
            product.getActive(),
            product.getCategory().getId(),
            product.getCategory().getName(),
            product.getBrand() == null ? null : product.getBrand().getId(),
            product.getBrand() == null ? null : product.getBrand().getName(),
            product.getModel(),
            product.getCondition() == null ? null : product.getCondition().name(),
            product.getWarrantyDuration(),
            product.getWarrantyType(),
            product.getPromotion(),
            product.getColor(),
            product.getCapacity(),
            product.getRam(),
            product.getProcessor(),
            product.getScreenSize()
        );
    }

    private Brand resolveBrand(Long brandId) {
        if (brandId == null) {
            return null;
        }
        return brandRepository.findById(brandId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Marque introuvable"));
    }

    private ProductCondition parseCondition(String condition) {
        if (condition == null || condition.isBlank()) {
            return ProductCondition.NEW;
        }
        try {
            return ProductCondition.valueOf(condition);
        } catch (IllegalArgumentException exception) {
            return ProductCondition.NEW;
        }
    }
}
