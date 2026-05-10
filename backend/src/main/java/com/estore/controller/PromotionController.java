package com.estore.controller;

import java.util.List;

import com.estore.dto.PromotionRequest;
import com.estore.entity.Promotion;
import com.estore.exception.ApiException;
import com.estore.repository.PromotionRepository;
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
@RequestMapping("/api/admin/promotions")
public class PromotionController {
    private final PromotionRepository promotionRepository;

    public PromotionController(PromotionRepository promotionRepository) {
        this.promotionRepository = promotionRepository;
    }

    @GetMapping
    public List<Promotion> findAll() {
        return promotionRepository.findAll();
    }

    @PostMapping
    public Promotion create(@Valid @RequestBody PromotionRequest request) {
        Promotion promotion = new Promotion();
        apply(promotion, request);
        return promotionRepository.save(promotion);
    }

    @PutMapping("/{id}")
    public Promotion update(@PathVariable Long id, @Valid @RequestBody PromotionRequest request) {
        Promotion promotion = promotionRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Promotion introuvable"));
        apply(promotion, request);
        return promotionRepository.save(promotion);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        promotionRepository.deleteById(id);
    }

    private void apply(Promotion promotion, PromotionRequest request) {
        promotion.setCode(request.code());
        promotion.setDiscountType(request.discountType());
        promotion.setDiscountValue(request.discountValue());
        promotion.setStartDate(request.startDate());
        promotion.setEndDate(request.endDate());
        promotion.setActive(request.active() == null || request.active());
    }
}
