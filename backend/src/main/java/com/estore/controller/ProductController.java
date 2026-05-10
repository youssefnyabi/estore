package com.estore.controller;

import java.util.List;

import com.estore.dto.ProductDto;
import com.estore.dto.ProductRequest;
import com.estore.dto.UpdateStockRequest;
import com.estore.service.CatalogService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final CatalogService catalogService;

    public ProductController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public List<ProductDto> findAll(
        @RequestParam(required = false) Long categoryId,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "false") boolean admin
    ) {
        return catalogService.findProducts(categoryId, search, admin);
    }

    @GetMapping("/{id}")
    public ProductDto findOne(@PathVariable Long id) {
        return catalogService.findProduct(id);
    }

    @PostMapping
    public ProductDto create(@Valid @RequestBody ProductRequest request) {
        return catalogService.createProduct(request);
    }

    @PutMapping("/{id}")
    public ProductDto update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return catalogService.updateProduct(id, request);
    }

    @PatchMapping("/{id}/stock")
    public ProductDto updateStock(@PathVariable Long id, @Valid @RequestBody UpdateStockRequest request) {
        return catalogService.updateStock(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        catalogService.deleteProduct(id);
    }
}
