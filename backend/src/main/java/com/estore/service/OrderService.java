package com.estore.service;

import java.util.List;

import com.estore.dto.OrderDto;
import com.estore.dto.OrderItemDto;
import com.estore.dto.UpdateOrderStatusRequest;
import com.estore.entity.CustomerOrder;
import com.estore.exception.ApiException;
import com.estore.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public List<OrderDto> findAll() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderDto> findByUser(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toDto).toList();
    }

    @Transactional
    public OrderDto updateStatus(Long orderId, UpdateOrderStatusRequest request) {
        CustomerOrder order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Commande introuvable"));
        order.setStatus(request.status());
        return toDto(orderRepository.save(order));
    }

    public OrderDto toDto(CustomerOrder order) {
        List<OrderItemDto> items = order.getItems().stream()
            .map(item -> new OrderItemDto(
                item.getProduct().getId(),
                item.getProductName(),
                item.getUnitPrice(),
                item.getQuantity(),
                item.getLineTotal()
            ))
            .toList();

        return new OrderDto(
            order.getId(),
            order.getOrderNumber(),
            order.getUser().getId(),
            order.getUser().getFullName(),
            order.getStatus(),
            order.getPaymentStatus(),
            order.getDeliveryStatus(),
            order.getTotal(),
            order.getCreatedAt(),
            items
        );
    }
}
