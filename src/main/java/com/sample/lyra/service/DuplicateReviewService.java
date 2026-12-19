package com.sample.lyra.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import com.sample.lyra.dto.DuplicateCandidateResponse;
import com.sample.lyra.dto.DuplicateReviewRequest;
import com.sample.lyra.dto.DuplicateReviewResponse;

import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.User;
import com.sample.lyra.entity.DuplicateReview;
import com.sample.lyra.entity.AuditEvent;
import com.sample.lyra.entity.Notification;

import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.DuplicateDecision;
import com.sample.lyra.enums.NeedVerificationStatus;

import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.DuplicateReviewRepository;
import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.AuditEventRepository;
import com.sample.lyra.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@PreAuthorize("hasRole('COORDINATOR')")
public class DuplicateReviewService {

    private final AidNeedRepository aidNeedRepository;
    private final UserRepository userRepository;
    private final DuplicateReviewRepository duplicateReviewRepository;
    private final AllocationRepository allocationRepository;
    private final AuditEventRepository auditEventRepository;
    private final NotificationRepository notificationRepository;

    public DuplicateReviewService(
            AidNeedRepository aidNeedRepository,
            UserRepository userRepository,
            DuplicateReviewRepository duplicateReviewRepository,
            AllocationRepository allocationRepository,
            AuditEventRepository auditEventRepository,
            NotificationRepository notificationRepository) {

        this.aidNeedRepository = aidNeedRepository;
        this.userRepository = userRepository;
        this.duplicateReviewRepository = duplicateReviewRepository;
        this.allocationRepository = allocationRepository;
        this.auditEventRepository = auditEventRepository;
        this.notificationRepository = notificationRepository;
    }

    // Find potential duplicate needs
    @Transactional(readOnly = true)
    public List<DuplicateCandidateResponse> findCandidates(Long needId) {

        AidNeed need = aidNeedRepository.findById(needId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aid need not found"));

        validateActiveNeed(need);

        return aidNeedRepository.findByCategory_IdAndArea_Id(
                        need.getCategory().getId(),
                        need.getArea().getId())
                .stream()
                .filter(other -> !other.getId().equals(needId))
                .filter(this::isActiveNeed)
                .filter(other -> !alreadyReviewed(
                        needId, other.getId()))
                .map(this::mapCandidate)
                .toList();
    }

    // Submit a duplicate review
    @Transactional
    public DuplicateReviewResponse review(
            DuplicateReviewRequest request,
            String email) {

        User coordinator = userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (coordinator.getRole() != Role.COORDINATOR
                || coordinator.getAccountStatus()
                   != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Active coordinator account required");
        }

        Long candidateId = request.candidateNeedId();
        Long canonicalId = request.canonicalNeedId();

        if (Objects.equals(candidateId, canonicalId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot compare a need with itself");
        }

        // Lock needs in a consistent order
        Long firstId = Math.min(candidateId, canonicalId);
        Long secondId = Math.max(candidateId, canonicalId);

        AidNeed first = lockNeed(firstId);
        AidNeed second = lockNeed(secondId);

        AidNeed candidate = first.getId().equals(candidateId)
                ? first : second;

        AidNeed canonical = first.getId().equals(canonicalId)
                ? first : second;

        validateActiveNeed(candidate);
        validateActiveNeed(canonical);

        // Both needs must belong to the same area and category
        if (!candidate.getCategory().getId()
                .equals(canonical.getCategory().getId())
                || !candidate.getArea().getId()
                .equals(canonical.getArea().getId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Needs must have the same category and area");
        }

        if (alreadyReviewed(candidateId, canonicalId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "These needs have already been reviewed");
        }

        // Apply merge decision
        if (request.decision() == DuplicateDecision.MERGE) {

            if (candidate.getVerificationStatus()
                    != NeedVerificationStatus.SUBMITTED) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Only submitted needs can be merged");
            }

            if (canonical.getVerificationStatus()
                    != NeedVerificationStatus.VERIFIED) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Original need must be verified first");
            }

            if (!allocationRepository
                    .findByNeed_Id(candidateId).isEmpty()) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Cannot merge a need with allocation history");
            }

            boolean hasMergedNeeds = duplicateReviewRepository
                    .findByCanonicalNeed_Id(candidateId)
                    .stream()
                    .anyMatch(item -> item.getDecision()
                            == DuplicateDecision.MERGE);

            if (hasMergedNeeds) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Cannot merge an existing canonical need");
            }

            candidate.setVerificationStatus(
                    NeedVerificationStatus.DUPLICATE);

            aidNeedRepository.save(candidate);
        }

        // Record the review
        DuplicateReview review = new DuplicateReview();

        review.setCandidateNeed(candidate);
        review.setCanonicalNeed(canonical);
        review.setReviewedBy(coordinator);
        review.setDecision(request.decision());
        review.setRemarks(request.remarks().trim());

        DuplicateReview savedReview =
                duplicateReviewRepository.saveAndFlush(review);

        // Save audit information
        AuditEvent audit = new AuditEvent();

        audit.setActor(coordinator);
        audit.setEntityType("DUPLICATE_REVIEW");
        audit.setEntityId(savedReview.getId());
        audit.setAction("DUPLICATE_REVIEW_COMPLETED");

        audit.setDetails(Map.of(
                "candidateNeedId", candidateId,
                "canonicalNeedId", canonicalId,
                "decision", request.decision().name()
        ));

        auditEventRepository.save(audit);

        // Notify the coordinator who submitted the candidate
        Notification notification = new Notification();

        notification.setUser(candidate.getCreatedBy());
        notification.setNotificationType("DUPLICATE_REVIEW");

        notification.setMessage(
                "Aid need #" + candidateId
                + " has been reviewed. Decision: "
                + request.decision().name());

        notificationRepository.save(notification);

        return new DuplicateReviewResponse(
                savedReview.getId(),
                candidateId,
                canonicalId,
                coordinator.getId(),
                savedReview.getDecision(),
                savedReview.getRemarks(),
                savedReview.getReviewedAt()
        );
    }

    // Lock a need before modifying it
    private AidNeed lockNeed(Long id) {

        return aidNeedRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Aid need not found: " + id));
    }

    // Check whether need is valid for review
    private boolean isActiveNeed(AidNeed need) {

        return (need.getVerificationStatus()
                    == NeedVerificationStatus.SUBMITTED
                || need.getVerificationStatus()
                    == NeedVerificationStatus.VERIFIED)
                && need.getValidUntil() != null
                && need.getValidUntil()
                        .isAfter(LocalDateTime.now());
    }

    private void validateActiveNeed(AidNeed need) {

        if (!isActiveNeed(need)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Need is expired or not eligible for review");
        }
    }

    // Prevent repeated reviews of the same pair
    private boolean alreadyReviewed(Long firstId, Long secondId) {

        boolean forward = duplicateReviewRepository
                .findByCandidateNeed_Id(firstId)
                .stream()
                .anyMatch(item -> item.getCanonicalNeed()
                        .getId().equals(secondId));

        boolean reverse = duplicateReviewRepository
                .findByCandidateNeed_Id(secondId)
                .stream()
                .anyMatch(item -> item.getCanonicalNeed()
                        .getId().equals(firstId));

        return forward || reverse;
    }

    private DuplicateCandidateResponse mapCandidate(AidNeed need) {

        return new DuplicateCandidateResponse(
                need.getId(),
                need.getCategory().getCategoryName(),
                need.getArea().getAreaName(),
                need.getDescription(),
                need.getRequestedQty(),
                need.getGroupSizeBand(),
                need.getUrgency(),
                need.getVerificationStatus(),
                need.getCreatedAt()
        );
    }
}