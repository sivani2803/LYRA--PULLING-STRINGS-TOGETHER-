package com.sample.lyra.service;

import com.sample.lyra.entity.AidNeed;
import com.sample.lyra.entity.Allocation;
import com.sample.lyra.entity.PartnerOrganization;
import com.sample.lyra.entity.ResourceOffer;
import com.sample.lyra.entity.DispatchTask;

import com.sample.lyra.repository.AidNeedRepository;
import com.sample.lyra.repository.AllocationRepository;
import com.sample.lyra.repository.PartnerOrganizationRepository;
import com.sample.lyra.repository.ResourceOfferRepository;
import com.sample.lyra.repository.DispatchTaskRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DispatchLockService {

    private final AidNeedRepository aidNeedRepository;
    private final AllocationRepository allocationRepository;
    private final PartnerOrganizationRepository partnerRepository;
    private final ResourceOfferRepository resourceOfferRepository;
    private final DispatchTaskRepository dispatchTaskRepository;

    public DispatchLockService(
            AidNeedRepository aidNeedRepository,
            AllocationRepository allocationRepository,
            PartnerOrganizationRepository partnerRepository,
            ResourceOfferRepository resourceOfferRepository,
            DispatchTaskRepository dispatchTaskRepository) {

        this.aidNeedRepository = aidNeedRepository;
        this.allocationRepository = allocationRepository;
        this.partnerRepository = partnerRepository;
        this.resourceOfferRepository = resourceOfferRepository;
        this.dispatchTaskRepository = dispatchTaskRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public LockedAllocation lockAllocation(Long allocationId) {

        Long needId = allocationRepository
                .findNeedIdByAllocationId(allocationId)
                .orElseThrow(() -> notFound("Allocation"));

        Long offerId = allocationRepository
                .findOfferIdByAllocationId(allocationId)
                .orElseThrow(() -> notFound("Resource offer"));

        Long partnerId = resourceOfferRepository
                .findPartnerIdByOfferId(offerId)
                .orElseThrow(() -> notFound("Partner"));

        AidNeed need = aidNeedRepository
                .findByIdForUpdate(needId)
                .orElseThrow(() -> notFound("Aid need"));

        PartnerOrganization partner = partnerRepository
                .findByIdForUpdate(partnerId)
                .orElseThrow(() -> notFound("Partner"));

        ResourceOffer offer = resourceOfferRepository
                .findByIdForUpdate(offerId)
                .orElseThrow(() -> notFound("Resource offer"));

        Allocation allocation = allocationRepository
                .findByIdForUpdate(allocationId)
                .orElseThrow(() -> notFound("Allocation"));

        return new LockedAllocation(
                need, partner, offer, allocation);
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public LockedDispatch lockDispatch(Long dispatchId) {

        Long allocationId = dispatchTaskRepository
                .findAllocationIdByDispatchId(dispatchId)
                .orElseThrow(() -> notFound("Dispatch task"));

        LockedAllocation context = lockAllocation(allocationId);

        DispatchTask task = dispatchTaskRepository
                .findByIdForUpdate(dispatchId)
                .orElseThrow(() -> notFound("Dispatch task"));

        return new LockedDispatch(context, task);
    }

    private ResponseStatusException notFound(String entity) {

        return new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                entity + " not found");
    }

    public record LockedAllocation(
            AidNeed need,
            PartnerOrganization partner,
            ResourceOffer offer,
            Allocation allocation
    ) {
    }

    public record LockedDispatch(
            LockedAllocation context,
            DispatchTask task
    ) {
    }
}