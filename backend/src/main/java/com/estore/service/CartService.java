package com.estore.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.estore.dto.AddCartItemRequest;
import com.estore.dto.CartDto;
import com.estore.dto.CartItemDto;
import com.estore.dto.CheckoutRequest;
import com.estore.dto.OrderDto;
import com.estore.dto.UpdateCartItemRequest;
import com.estore.entity.Cart;
import com.estore.entity.CartItem;
import com.estore.entity.CustomerOrder;
import com.estore.entity.Delivery;
import com.estore.entity.Payment;
import com.estore.entity.PaymentMethod;
import com.estore.entity.OrderItem;
import com.estore.entity.Product;
import com.estore.entity.StockMovement;
import com.estore.entity.StockMovementType;
import com.estore.entity.User;
import com.estore.exception.ApiException;
import com.estore.repository.CartItemRepository;
import com.estore.repository.CartRepository;
import com.estore.repository.DeliveryRepository;
import com.estore.repository.OrderRepository;
import com.estore.repository.PaymentRepository;
import com.estore.repository.ProductRepository;
import com.estore.repository.StockMovementRepository;
import com.estore.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CartService {
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final DeliveryRepository deliveryRepository;
    private final StockMovementRepository stockMovementRepository;
    private final OrderService orderService;

    public CartService(
        CartRepository cartRepository,
        CartItemRepository cartItemRepository,
        ProductRepository productRepository,
        UserRepository userRepository,
        OrderRepository orderRepository,
        PaymentRepository paymentRepository,
        DeliveryRepository deliveryRepository,
        StockMovementRepository stockMovementRepository,
        OrderService orderService
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.deliveryRepository = deliveryRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.orderService = orderService;
    }

    @Transactional
    public CartDto getCart(Long userId) {
        return toDto(getOrCreateCart(userId));
    }

    @Transactional
    public CartDto addItem(AddCartItemRequest request) {
        Cart cart = getOrCreateCart(request.userId());
        Product product = productRepository.findById(request.productId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Produit introuvable"));

        if (product.getStock() < request.quantity()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Stock insuffisant");
        }

        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId()).orElseGet(() -> {
            CartItem created = new CartItem();
            created.setCart(cart);
            created.setProduct(product);
            created.setQuantity(0);
            cart.getItems().add(created);
            return created;
        });
        item.setQuantity(item.getQuantity() + request.quantity());
        cartItemRepository.save(item);
        return toDto(cartRepository.save(cart));
    }

    @Transactional
    public CartDto updateItem(Long itemId, UpdateCartItemRequest request) {
        CartItem item = cartItemRepository.findById(itemId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Article panier introuvable"));

        if (item.getProduct().getStock() < request.quantity()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Stock insuffisant");
        }

        item.setQuantity(request.quantity());
        cartItemRepository.save(item);
        return toDto(item.getCart());
    }

    @Transactional
    public CartDto removeItem(Long itemId) {
        CartItem item = cartItemRepository.findById(itemId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Article panier introuvable"));
        Cart cart = item.getCart();
        cart.getItems().remove(item);
        cartItemRepository.delete(item);
        return toDto(cart);
    }

    @Transactional
    public OrderDto checkout(CheckoutRequest request) {
        Cart cart = getOrCreateCart(request.userId());
        if (cart.getItems().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Panier vide");
        }

        CustomerOrder order = new CustomerOrder();
        order.setUser(cart.getUser());

        BigDecimal total = BigDecimal.ZERO;
        for (CartItem cartItem : List.copyOf(cart.getItems())) {
            Product product = cartItem.getProduct();
            if (product.getStock() < cartItem.getQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Stock insuffisant pour " + product.getName());
            }

            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            total = total.add(lineTotal);
            product.setStock(product.getStock() - cartItem.getQuantity());
            productRepository.save(product);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setLineTotal(lineTotal);
            order.getItems().add(orderItem);

            StockMovement movement = new StockMovement();
            movement.setProduct(product);
            movement.setType(StockMovementType.OUT);
            movement.setQuantity(cartItem.getQuantity());
            movement.setReason("Commande client");
            stockMovementRepository.save(movement);
        }

        order.setTotal(total);
        cart.getItems().clear();
        cartRepository.save(cart);
        CustomerOrder saved = orderRepository.save(order);
        createPaymentAndDelivery(request, saved);
        return orderService.toDto(saved);
    }

    private void createPaymentAndDelivery(CheckoutRequest request, CustomerOrder order) {
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(order.getTotal());
        payment.setMethod(parsePaymentMethod(request.paymentMethod()));
        paymentRepository.save(payment);

        Delivery delivery = new Delivery();
        delivery.setOrder(order);
        delivery.setFullName(defaultText(request.fullName(), order.getUser().getFullName()));
        delivery.setPhone(defaultText(request.phone(), "Non renseigne"));
        delivery.setAddress(defaultText(request.address(), "Adresse non renseignee"));
        delivery.setCity(defaultText(request.city(), "Casablanca"));
        delivery.setPostalCode(request.postalCode());
        delivery.setDeliveryFee(BigDecimal.valueOf(30));
        delivery.setEstimatedDate(LocalDate.now().plusDays(3));
        deliveryRepository.save(delivery);
    }

    private PaymentMethod parsePaymentMethod(String method) {
        if (method == null || method.isBlank()) {
            return PaymentMethod.CASH_ON_DELIVERY;
        }
        try {
            return PaymentMethod.valueOf(method);
        } catch (IllegalArgumentException exception) {
            return PaymentMethod.CASH_ON_DELIVERY;
        }
    }

    private String defaultText(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
            Cart cart = new Cart();
            cart.setUser(user);
            return cartRepository.save(cart);
        });
    }

    private CartDto toDto(Cart cart) {
        List<CartItemDto> items = cart.getItems().stream().map(item -> {
            BigDecimal lineTotal = item.getProduct().getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            return new CartItemDto(
                item.getId(),
                item.getProduct().getId(),
                item.getProduct().getName(),
                item.getProduct().getImageUrl(),
                item.getProduct().getPrice(),
                item.getQuantity(),
                lineTotal
            );
        }).toList();

        BigDecimal total = items.stream()
            .map(CartItemDto::lineTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartDto(cart.getUser().getId(), items, total);
    }
}
