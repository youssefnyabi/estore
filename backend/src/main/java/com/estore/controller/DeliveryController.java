package com.estore.controller;

import java.util.List;

import com.estore.dto.DeliveryDto;
import com.estore.dto.StatusRequest;
import com.estore.entity.Delivery;
import com.estore.entity.DeliveryStatus;
import com.estore.exception.ApiException;
import com.estore.repository.DeliveryRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/deliveries")
public class DeliveryController {
    private final DeliveryRepository deliveryRepository;

    public DeliveryController(DeliveryRepository deliveryRepository) {
        this.deliveryRepository = deliveryRepository;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<DeliveryDto> findAll() {
        return deliveryRepository.findAll().stream().map(this::toDto).toList();
    }

    @PutMapping("/{id}/status")
    public DeliveryDto updateStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        Delivery delivery = deliveryRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Livraison introuvable"));
        delivery.setStatus(DeliveryStatus.valueOf(request.status()));
        return toDto(deliveryRepository.save(delivery));
    }

    private DeliveryDto toDto(Delivery delivery) {
        return new DeliveryDto(
            delivery.getId(),
            delivery.getOrder().getId(),
            delivery.getFullName(),
            delivery.getPhone(),
            delivery.getAddress(),
            delivery.getCity(),
            delivery.getPostalCode(),
            delivery.getDeliveryFee(),
            delivery.getStatus(),
            delivery.getEstimatedDate()
        );
    }
}
