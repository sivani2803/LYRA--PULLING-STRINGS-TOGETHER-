package com.sample.lyra.repository;

import com.sample.lyra.entity.DuplicateReview;
import com.sample.lyra.enums.DuplicateDecision;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DuplicateReviewRepository
        extends JpaRepository<DuplicateReview, Long> {

    List<DuplicateReview> findByCandidateNeed_Id(
            Long needId);

    List<DuplicateReview> findByCanonicalNeed_Id(
            Long needId);

    List<DuplicateReview> findByDecision(
            DuplicateDecision decision);
}