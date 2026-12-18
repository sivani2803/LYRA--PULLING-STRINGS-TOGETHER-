package com.sample.lyra.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.sample.lyra.enums.ConfirmationMethod;

import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "delivery_proofs")
public class DeliveryProof {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "dispatch_id",
                nullable = false, unique = true)
    private DispatchTask dispatchTask;

    @Column(name = "confirmed_qty", nullable = false,
            precision = 12, scale = 2)
    private BigDecimal confirmedQty;

    @Enumerated(EnumType.STRING)
    @Column(name = "confirmation_method", nullable = false)
    private ConfirmationMethod confirmationMethod;

    @Column(name = "proof_url", length = 500)
    private String proofUrl;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "confirmed_by", nullable = false)
    private User confirmedBy;

    @CreationTimestamp
    @Column(name = "confirmed_at", nullable = false,
            updatable = false)
    private LocalDateTime confirmedAt;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    public DeliveryProof() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public DispatchTask getDispatchTask() {
        return dispatchTask;
    }

    public void setDispatchTask(DispatchTask dispatchTask) {
        this.dispatchTask = dispatchTask;
    }

    public BigDecimal getConfirmedQty() {
        return confirmedQty;
    }

    public void setConfirmedQty(BigDecimal confirmedQty) {
        this.confirmedQty = confirmedQty;
    }

    public ConfirmationMethod getConfirmationMethod() {
        return confirmationMethod;
    }

    public void setConfirmationMethod(
            ConfirmationMethod confirmationMethod) {
        this.confirmationMethod = confirmationMethod;
    }

    public String getProofUrl() {
        return proofUrl;
    }

    public void setProofUrl(String proofUrl) {
        this.proofUrl = proofUrl;
    }

    public User getConfirmedBy() {
        return confirmedBy;
    }

    public void setConfirmedBy(User confirmedBy) {
        this.confirmedBy = confirmedBy;
    }

    public LocalDateTime getConfirmedAt() {
        return confirmedAt;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}