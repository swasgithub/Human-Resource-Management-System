package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.AuthDtos.*;
import com.EMS.ems_backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AdminController {
    private final AuthService auth;

    /** Public only until the first ADMIN exists; the service verifies the deployment secret. */
    @PostMapping("/initial-admin-setup")
    public ResponseEntity<Response> initialAdminSetup(@Valid @RequestBody InitialAdmin request) {
        return new ResponseEntity<>(auth.createInitialAdmin(request), HttpStatus.CREATED);
    }

    @PostMapping("/admin/hr-accounts")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProvisionedUser> provisionHr(@Valid @RequestBody ProvisionHr request) {
        return new ResponseEntity<>(auth.provisionHr(request), HttpStatus.CREATED);
    }

    /** Rotates a pending employee's invitation token and returns the new activation URL once. */
    @PostMapping("/admin/employees/{employeeId}/resend-activation")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProvisionedUser> resendActivation(@PathVariable Long employeeId) {
        return ResponseEntity.ok(auth.resendActivation(employeeId));
    }

    @PostMapping("/hr/employees/{employeeId}/assign-manager")
    @PreAuthorize("hasRole('HR')")
    public ResponseEntity<ProvisionedUser> assignManager(@PathVariable Long employeeId) {
        return ResponseEntity.ok(auth.assignManager(employeeId));
    }
}
