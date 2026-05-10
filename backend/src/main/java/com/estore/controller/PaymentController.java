package com.estore.controller;

import com.estore.dto.PaymentDto;
import com.estore.entity.Payment;
import com.estore.exception.ApiException;
import com.estore.repository.PaymentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    private final PaymentRepository paymentRepository;

    public PaymentController(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    @GetMapping("/{orderId}")
    @Transactional(readOnly = true)
    public PaymentDto findByOrder(@PathVariable Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Paiement introuvable"));
        return new PaymentDto(
            payment.getId(),
            payment.getOrder().getId(),
            payment.getMethod(),
            payment.getAmount(),
            payment.getStatus(),
            payment.getPaymentDate(),
            payment.getTransactionReference()
        );
    }
}
