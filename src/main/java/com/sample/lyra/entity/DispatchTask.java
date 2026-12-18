package com.sample.lyra.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import com.sample.lyra.enums.DispatchStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "dispatch_tasks")
public class DispatchTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "allocation_id",
                nullable = false, unique = true)
    private Allocation allocation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "volunteer_id", nullable = false)
    private User volunteer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "assigned_by", nullable = false)
    private User assignedBy;

    @Column(name = "pickup_instructions",
            columnDefinition = "TEXT")
    private String pickupInstructions;

    @Column(name = "delivery_instructions",
            columnDefinition = "TEXT")
    private String deliveryInstructions;

    @Column(name = "planned_at", nullable = false)
    private LocalDateTime plannedAt;

    @Column(name = "deliver_by", nullable = false)
    private LocalDateTime deliverBy;

    @Column(name = "accepted_at")
    private LocalDateTime acceptedAt;

    @Column(name = "picked_up_at")
    private LocalDateTime pickedUpAt;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DispatchStatus status = DispatchStatus.ASSIGNED;

    @JsonIgnore
    @Column(name = "ack_code_hash", length = 255)
    private String ackCodeHash;

    @Column(name = "ack_code_expires_at")
    private LocalDateTime ackCodeExpiresAt;

    @Column(name = "ack_attempts", nullable = false,
            columnDefinition = "INT UNSIGNED")
    private Integer ackAttempts = 0;

    @Column(name = "ack_code_used_at")
    private LocalDateTime ackCodeUsedAt;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public DispatchTask() {
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Allocation getAllocation() {
        return allocation;
    }

    public void setAllocation(Allocation allocation) {
        this.allocation = allocation;
    }

    public User getVolunteer() {
        return volunteer;
    }

    public void setVolunteer(User volunteer) {
        this.volunteer = volunteer;
    }

    public User getAssignedBy() {
        return assignedBy;
    }

    public void setAssignedBy(User assignedBy) {
        this.assignedBy = assignedBy;
    }

    public String getPickupInstructions() {
        return pickupInstructions;
    }

    public void setPickupInstructions(String pickupInstructions) {
        this.pickupInstructions = pickupInstructions;
    }

    public String getDeliveryInstructions() {
        return deliveryInstructions;
    }

    public void setDeliveryInstructions(
            String deliveryInstructions) {
        this.deliveryInstructions = deliveryInstructions;
    }

    public LocalDateTime getPlannedAt() {
        return plannedAt;
    }

    public void setPlannedAt(LocalDateTime plannedAt) {
        this.plannedAt = plannedAt;
    }

    public LocalDateTime getDeliverBy() {
        return deliverBy;
    }

    public void setDeliverBy(LocalDateTime deliverBy) {
        this.deliverBy = deliverBy;
    }

    public LocalDateTime getAcceptedAt() {
        return acceptedAt;
    }

    public void setAcceptedAt(LocalDateTime acceptedAt) {
        this.acceptedAt = acceptedAt;
    }

    public LocalDateTime getPickedUpAt() {
        return pickedUpAt;
    }

    public void setPickedUpAt(LocalDateTime pickedUpAt) {
        this.pickedUpAt = pickedUpAt;
    }

    public LocalDateTime getDeliveredAt() {
        return deliveredAt;
    }

    public void setDeliveredAt(LocalDateTime deliveredAt) {
        this.deliveredAt = deliveredAt;
    }

    public DispatchStatus getStatus() {
        return status;
    }

    public void setStatus(DispatchStatus status) {
        this.status = status;
    }

    public String getAckCodeHash() {
        return ackCodeHash;
    }

    public void setAckCodeHash(String ackCodeHash) {
        this.ackCodeHash = ackCodeHash;
    }

    public LocalDateTime getAckCodeExpiresAt() {
        return ackCodeExpiresAt;
    }

    public void setAckCodeExpiresAt(
            LocalDateTime ackCodeExpiresAt) {
        this.ackCodeExpiresAt = ackCodeExpiresAt;
    }

    public Integer getAckAttempts() {
        return ackAttempts;
    }

    public void setAckAttempts(Integer ackAttempts) {
        this.ackAttempts = ackAttempts;
    }

    public LocalDateTime getAckCodeUsedAt() {
        return ackCodeUsedAt;
    }

    public void setAckCodeUsedAt(
            LocalDateTime ackCodeUsedAt) {
        this.ackCodeUsedAt = ackCodeUsedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}