package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.entity.UserAccount;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.repository.UserAccountRepository;
import com.EMS.ems_backend.service.CurrentUserService;

import lombok.AllArgsConstructor;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class CurrentUserServiceImpl implements CurrentUserService {

    private final UserAccountRepository users;

    public UserAccount getCurrentUser() {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        return users.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Authenticated user does not exist"
                        )
                );
    }
}