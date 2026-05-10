package com.estore.controller;

import java.util.List;

import com.estore.dto.BrandDto;
import com.estore.dto.BrandRequest;
import com.estore.entity.Brand;
import com.estore.exception.ApiException;
import com.estore.repository.BrandRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class BrandController {
    private final BrandRepository brandRepository;

    public BrandController(BrandRepository brandRepository) {
        this.brandRepository = brandRepository;
    }

    @GetMapping("/brands")
    public List<BrandDto> findAll() {
        return brandRepository.findAll().stream().map(this::toDto).toList();
    }

    @PostMapping("/admin/brands")
    public BrandDto create(@Valid @RequestBody BrandRequest request) {
        return toDto(brandRepository.save(new Brand(request.name(), request.logo())));
    }

    @PutMapping("/admin/brands/{id}")
    public BrandDto update(@PathVariable Long id, @Valid @RequestBody BrandRequest request) {
        Brand brand = brandRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Marque introuvable"));
        brand.setName(request.name());
        brand.setLogo(request.logo());
        return toDto(brandRepository.save(brand));
    }

    @DeleteMapping("/admin/brands/{id}")
    public void delete(@PathVariable Long id) {
        brandRepository.deleteById(id);
    }

    private BrandDto toDto(Brand brand) {
        return new BrandDto(brand.getId(), brand.getName(), brand.getLogo());
    }
}
