package com.EMS.ems_backend.security;

import com.EMS.ems_backend.repository.UserAccountRepository;

import lombok.AllArgsConstructor;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserAccountRepository accounts;

    @Override
    public UserDetails loadUserByUsername(String email) {
        var a = accounts.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("Invalid credentials"));

        return User.withUsername(a.getEmail())
            .password(a.getPassword())
            .authorities(
                new SimpleGrantedAuthority("ROLE_" + a.getRole().name())
            )
            .disabled(!a.getEnabled())
            .accountLocked(a.getAccountLocked())
            .build();
    }
}