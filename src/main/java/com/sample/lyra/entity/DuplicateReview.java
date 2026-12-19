package com.sample.lyra.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import com.sample.lyra.enums.DuplicateDecision;

import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "duplicate_reviews")
public class DuplicateReview {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "candidate_need_id", nullable = false)
    private AidNeed candidateNeed;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "canonical_need_id", nullable = false)
    private AidNeed canonicalNeed;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reviewed_by", nullable = false)
    private User reviewedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DuplicateDecision decision;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @CreationTimestamp
    @Column(name = "reviewed_at", nullable = false,
            updatable = false)
    private LocalDateTime reviewedAt;

    public DuplicateReview() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public AidNeed getCandidateNeed() {
        return candidateNeed;
    }

    public void setCandidateNeed(AidNeed candidateNeed) {
        this.candidateNeed = candidateNeed;
    }

    public AidNeed getCanonicalNeed() {
        return canonicalNeed;
    }

    public void setCanonicalNeed(AidNeed canonicalNeed) {
        this.canonicalNeed = canonicalNeed;
    }

    public User getReviewedBy() {
        return reviewedBy;
    }

    public void setReviewedBy(User reviewedBy) {
        this.reviewedBy = reviewedBy;
    }

    public DuplicateDecision getDecision() {
        return decision;
    }

    public void setDecision(DuplicateDecision decision) {
        this.decision = decision;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }
}