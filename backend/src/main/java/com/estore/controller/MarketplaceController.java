package com.estore.controller;

import java.util.List;

import com.estore.dto.ComplaintDto;
import com.estore.dto.ComplaintRequest;
import com.estore.dto.ReturnDto;
import com.estore.dto.ReturnRequestDto;
import com.estore.dto.ReviewDto;
import com.estore.dto.ReviewRequest;
import com.estore.dto.StatusRequest;
import com.estore.dto.WishlistDto;
import com.estore.dto.WishlistRequest;
import com.estore.service.MarketplaceService;
import jakarta.validation.Valid;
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
public class MarketplaceController {
    private final MarketplaceService marketplaceService;

    public MarketplaceController(MarketplaceService marketplaceService) {
        this.marketplaceService = marketplaceService;
    }

    @PostMapping("/reviews")
    public ReviewDto createReview(@Valid @RequestBody ReviewRequest request) {
        return marketplaceService.createReview(request);
    }

    @GetMapping("/products/{productId}/reviews")
    public List<ReviewDto> findReviews(@PathVariable Long productId) {
        return marketplaceService.findReviewsByProduct(productId);
    }

    @GetMapping("/admin/reviews")
    public List<ReviewDto> findAllReviews() {
        return marketplaceService.findAllReviews();
    }

    @DeleteMapping("/admin/reviews/{id}")
    public void deleteReview(@PathVariable Long id) {
        marketplaceService.deleteReview(id);
    }

    @GetMapping("/wishlists/{userId}")
    public List<WishlistDto> findWishlist(@PathVariable Long userId) {
        return marketplaceService.findWishlist(userId);
    }

    @PostMapping("/wishlists")
    public WishlistDto addWishlist(@Valid @RequestBody WishlistRequest request) {
        return marketplaceService.addWishlist(request);
    }

    @DeleteMapping("/wishlists/{id}")
    public void removeWishlist(@PathVariable Long id) {
        marketplaceService.removeWishlist(id);
    }

    @PostMapping("/complaints")
    public ComplaintDto createComplaint(@Valid @RequestBody ComplaintRequest request) {
        return marketplaceService.createComplaint(request);
    }

    @GetMapping("/complaints/my-complaints/{userId}")
    public List<ComplaintDto> findMyComplaints(@PathVariable Long userId) {
        return marketplaceService.findComplaintsByUser(userId);
    }

    @GetMapping("/admin/complaints")
    public List<ComplaintDto> findAllComplaints() {
        return marketplaceService.findAllComplaints();
    }

    @PutMapping("/admin/complaints/{id}/status")
    public ComplaintDto updateComplaintStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return marketplaceService.updateComplaintStatus(id, request.status());
    }

    @PostMapping("/returns")
    public ReturnDto createReturn(@Valid @RequestBody ReturnRequestDto request) {
        return marketplaceService.createReturn(request);
    }

    @GetMapping("/admin/returns")
    public List<ReturnDto> findReturns() {
        return marketplaceService.findAllReturns();
    }

    @PutMapping("/admin/returns/{id}/status")
    public ReturnDto updateReturnStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return marketplaceService.updateReturnStatus(id, request.status());
    }
}
