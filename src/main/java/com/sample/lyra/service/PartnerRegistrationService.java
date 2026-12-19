package com.sample.lyra.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import com.sample.lyra.dto.PartnerRegisterRequest;
import com.sample.lyra.dto.PartnerRegisterResponse;

import com.sample.lyra.entity.User;
import com.sample.lyra.entity.PartnerOrganization;
import com.sample.lyra.entity.ServiceArea;

import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;
import com.sample.lyra.enums.PartnerVerificationStatus;

import com.sample.lyra.repository.UserRepository;
import com.sample.lyra.repository.PartnerOrganizationRepository;
import com.sample.lyra.repository.ServiceAreaRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PartnerRegistrationService {

    private final UserRepository userRepository;

    private final PartnerOrganizationRepository partnerRepository;

    private final ServiceAreaRepository serviceAreaRepository;

    private final PasswordEncoder passwordEncoder;

    public PartnerRegistrationService(

            UserRepository userRepository,
            PartnerOrganizationRepository partnerRepository,
            ServiceAreaRepository serviceAreaRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.partnerRepository = partnerRepository;
        this.serviceAreaRepository = serviceAreaRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public PartnerRegisterResponse registerPartner(
            PartnerRegisterRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        // 1. Check duplicate email

        if (userRepository.existsByEmailIgnoreCase(email)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Unable to register with this email"
            );
        }

        // 2. Validate password byte length

        if (request.password().getBytes(
                StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Password exceeds maximum byte length"
            );
        }

        // 3. Find service area

        ServiceArea area = serviceAreaRepository
                .findById(request.serviceAreaId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Service area not found"
                    )
                );

        // Normalize optional registration number

        String registrationNumber =
                request.registrationNumber();

        if (registrationNumber != null) {

            registrationNumber = registrationNumber.trim();

            if (registrationNumber.isEmpty()) {

                registrationNumber = null;
            }
        }

        // 4. Create partner organization

        PartnerOrganization partner =
                new PartnerOrganization();

        partner.setOrganizationName(
                request.organizationName().trim()
        );

        partner.setOrganizationType(
                request.organizationType().trim()
        );

        partner.setRegistrationNumber(registrationNumber);

        partner.setContactEmail(
                request.contactEmail().trim()
        );

        partner.setContactPhone(request.contactPhone());

        partner.setServiceArea(area);

        partner.setVerificationStatus(
                PartnerVerificationStatus.PENDING
        );

        PartnerOrganization savedPartner;

        User savedUser;

        try {

            savedPartner = partnerRepository
                    .saveAndFlush(partner);

            // 5. Create partner representative account

            User user = new User();

            user.setName(request.name().trim());

            user.setEmail(email);

            user.setPhone(request.phone());

            user.setPasswordHash(
                passwordEncoder.encode(request.password())
            );

            user.setRole(Role.PARTNER);

            user.setAccountStatus(AccountStatus.ACTIVE);

            // Link user to organization

            user.setPartnerOrganization(savedPartner);

            savedUser = userRepository.saveAndFlush(user);

        } catch (DataIntegrityViolationException ex) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Unable to register with provided details"
            );
        }

        // 6. Return registration response

        return new PartnerRegisterResponse(

            savedUser.getId(),

            savedPartner.getId(),

            savedPartner.getOrganizationName(),

            savedUser.getEmail(),

            savedUser.getRole(),

            savedUser.getAccountStatus(),

            savedPartner.getVerificationStatus(),

            "Partner registered successfully. Awaiting verification."
        );
    }
}