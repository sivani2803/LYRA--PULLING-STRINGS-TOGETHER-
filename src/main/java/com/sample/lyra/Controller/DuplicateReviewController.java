package com.sample.lyra.Controller;

import java.util.List;

import com.sample.lyra.dto.DuplicateCandidateResponse;
import com.sample.lyra.dto.DuplicateReviewRequest;
import com.sample.lyra.dto.DuplicateReviewResponse;
import com.sample.lyra.service.DuplicateReviewService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coordinator")
public class DuplicateReviewController {

    private final DuplicateReviewService duplicateReviewService;

    public DuplicateReviewController(
            DuplicateReviewService duplicateReviewService) {

        this.duplicateReviewService = duplicateReviewService;
    }

    @GetMapping("/needs/{id}/duplicate-candidates")
    public ResponseEntity<List<DuplicateCandidateResponse>>
            findCandidates(@PathVariable Long id) {

        return ResponseEntity.ok(
                duplicateReviewService.findCandidates(id));
    }

    @PostMapping("/duplicate-reviews")
    public ResponseEntity<DuplicateReviewResponse> review(
            @Valid @RequestBody DuplicateReviewRequest request,
            Authentication authentication) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(duplicateReviewService.review(
                        request,
                        authentication.getName()));
    }
}