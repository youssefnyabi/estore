package com.estore.service;

import java.util.List;

import com.estore.dto.ComplaintDto;
import com.estore.dto.ComplaintRequest;
import com.estore.dto.ReturnDto;
import com.estore.dto.ReturnRequestDto;
import com.estore.dto.ReviewDto;
import com.estore.dto.ReviewRequest;
import com.estore.dto.WishlistDto;
import com.estore.dto.WishlistRequest;
import com.estore.entity.Complaint;
import com.estore.entity.ComplaintStatus;
import com.estore.entity.CustomerOrder;
import com.estore.entity.Product;
import com.estore.entity.ReturnRequest;
import com.estore.entity.ReturnStatus;
import com.estore.entity.Review;
import com.estore.entity.User;
import com.estore.entity.Wishlist;
import com.estore.exception.ApiException;
import com.estore.repository.ComplaintRepository;
import com.estore.repository.OrderRepository;
import com.estore.repository.ProductRepository;
import com.estore.repository.ReturnRequestRepository;
import com.estore.repository.ReviewRepository;
import com.estore.repository.UserRepository;
import com.estore.repository.WishlistRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MarketplaceService {
    private final ReviewRepository reviewRepository;
    private final WishlistRepository wishlistRepository;
    private final ComplaintRepository complaintRepository;
    private final ReturnRequestRepository returnRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public MarketplaceService(
        ReviewRepository reviewRepository,
        WishlistRepository wishlistRepository,
        ComplaintRepository complaintRepository,
        ReturnRequestRepository returnRepository,
        UserRepository userRepository,
        ProductRepository productRepository,
        OrderRepository orderRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.wishlistRepository = wishlistRepository;
        this.complaintRepository = complaintRepository;
        this.returnRepository = returnRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> findReviewsByProduct(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId).stream().map(this::toReviewDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> findAllReviews() {
        return reviewRepository.findAll().stream().map(this::toReviewDto).toList();
    }

    @Transactional
    public ReviewDto createReview(ReviewRequest request) {
        User user = getUser(request.userId());
        Product product = getProduct(request.productId());
        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(request.rating());
        review.setComment(request.comment());
        return toReviewDto(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public List<WishlistDto> findWishlist(Long userId) {
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toWishlistDto).toList();
    }

    @Transactional
    public WishlistDto addWishlist(WishlistRequest request) {
        Wishlist existing = wishlistRepository.findByUserIdAndProductId(request.userId(), request.productId()).orElse(null);
        if (existing != null) {
            return toWishlistDto(existing);
        }
        Wishlist wishlist = new Wishlist();
        wishlist.setUser(getUser(request.userId()));
        wishlist.setProduct(getProduct(request.productId()));
        return toWishlistDto(wishlistRepository.save(wishlist));
    }

    @Transactional
    public void removeWishlist(Long id) {
        wishlistRepository.deleteById(id);
    }

    @Transactional
    public void deleteReview(Long id) {
        reviewRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<ComplaintDto> findComplaintsByUser(Long userId) {
        return complaintRepository.findByUserIdOrderByCreatedAtDesc(userId).stream().map(this::toComplaintDto).toList();
    }

    @Transactional(readOnly = true)
    public List<ComplaintDto> findAllComplaints() {
        return complaintRepository.findAll().stream().map(this::toComplaintDto).toList();
    }

    @Transactional
    public ComplaintDto createComplaint(ComplaintRequest request) {
        Complaint complaint = new Complaint();
        complaint.setUser(getUser(request.userId()));
        if (request.orderId() != null) {
            complaint.setOrder(getOrder(request.orderId()));
        }
        complaint.setSubject(request.subject());
        complaint.setMessage(request.message());
        return toComplaintDto(complaintRepository.save(complaint));
    }

    @Transactional
    public ComplaintDto updateComplaintStatus(Long id, String status) {
        Complaint complaint = complaintRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Reclamation introuvable"));
        complaint.setStatus(ComplaintStatus.valueOf(status));
        return toComplaintDto(complaintRepository.save(complaint));
    }

    @Transactional(readOnly = true)
    public List<ReturnDto> findAllReturns() {
        return returnRepository.findAll().stream().map(this::toReturnDto).toList();
    }

    @Transactional
    public ReturnDto createReturn(ReturnRequestDto request) {
        ReturnRequest returnRequest = new ReturnRequest();
        returnRequest.setUser(getUser(request.userId()));
        returnRequest.setOrder(getOrder(request.orderId()));
        returnRequest.setProduct(getProduct(request.productId()));
        returnRequest.setReason(request.reason());
        return toReturnDto(returnRepository.save(returnRequest));
    }

    @Transactional
    public ReturnDto updateReturnStatus(Long id, String status) {
        ReturnRequest returnRequest = returnRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Retour introuvable"));
        returnRequest.setStatus(ReturnStatus.valueOf(status));
        return toReturnDto(returnRepository.save(returnRequest));
    }

    private User getUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    private Product getProduct(Long id) {
        return productRepository.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Produit introuvable"));
    }

    private CustomerOrder getOrder(Long id) {
        return orderRepository.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Commande introuvable"));
    }

    private ReviewDto toReviewDto(Review review) {
        return new ReviewDto(
            review.getId(),
            review.getUser().getId(),
            review.getUser().getFullName(),
            review.getProduct().getId(),
            review.getProduct().getName(),
            review.getRating(),
            review.getComment(),
            review.getCreatedAt()
        );
    }

    private WishlistDto toWishlistDto(Wishlist wishlist) {
        return new WishlistDto(
            wishlist.getId(),
            wishlist.getUser().getId(),
            wishlist.getProduct().getId(),
            wishlist.getProduct().getName(),
            wishlist.getProduct().getImageUrl(),
            wishlist.getCreatedAt()
        );
    }

    private ComplaintDto toComplaintDto(Complaint complaint) {
        return new ComplaintDto(
            complaint.getId(),
            complaint.getUser().getId(),
            complaint.getOrder() == null ? null : complaint.getOrder().getId(),
            complaint.getSubject(),
            complaint.getMessage(),
            complaint.getStatus(),
            complaint.getCreatedAt()
        );
    }

    private ReturnDto toReturnDto(ReturnRequest returnRequest) {
        return new ReturnDto(
            returnRequest.getId(),
            returnRequest.getUser().getId(),
            returnRequest.getOrder().getId(),
            returnRequest.getProduct().getId(),
            returnRequest.getProduct().getName(),
            returnRequest.getReason(),
            returnRequest.getStatus(),
            returnRequest.getCreatedAt()
        );
    }
}
