package com.sample.lyra.repository;

import com.sample.lyra.entity.User;
import com.sample.lyra.enums.Role;
import com.sample.lyra.enums.AccountStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface UserRepository
        extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    List<User> findByRole(Role role);

    List<User> findByRoleAndAccountStatus(
            Role role, AccountStatus accountStatus);

    List<User> findByPartnerOrganization_Id(Long partnerId);
}