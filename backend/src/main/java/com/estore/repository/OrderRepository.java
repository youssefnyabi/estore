package com.estore.repository;

import java.util.List;

import com.estore.entity.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {
    List<CustomerOrder> findAllByOrderByCreatedAtDesc();
    List<CustomerOrder> findByUserIdOrderByCreatedAtDesc(Long userId);
}
