package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.AuthDtos.*;
import com.EMS.ems_backend.entity.*;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.repository.*;
import com.EMS.ems_backend.security.JwtService;
import com.EMS.ems_backend.service.AccountProvisioningService;
import com.EMS.ems_backend.service.AuthService;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserAccountRepository accounts;
    private final EmployeeRepository employees;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final AccountProvisioningService provisioning;
    private final DepartmentRepository departments;

    private final String initialAdminSetupSecret;

    public AuthServiceImpl(UserAccountRepository accounts, EmployeeRepository employees,
                           PasswordEncoder encoder, JwtService jwt,
                           AccountProvisioningService provisioning,
                           DepartmentRepository departments,
                           @Value("${app.initial-admin-setup-secret}") String initialAdminSetupSecret) {
        this.accounts = accounts;
        this.employees = employees;
        this.encoder = encoder;
        this.jwt = jwt;
        this.provisioning = provisioning;
        this.departments = departments;
        this.initialAdminSetupSecret = initialAdminSetupSecret;
    }

    @Override
    @Transactional
    public Response createInitialAdmin(InitialAdmin request) {
        if (initialAdminSetupSecret == null || initialAdminSetupSecret.isBlank()
                || !MessageDigest.isEqual(initialAdminSetupSecret.getBytes(StandardCharsets.UTF_8),
                request.getSetupSecret().getBytes(StandardCharsets.UTF_8))) {
            throw new IllegalArgumentException("Initial administrator setup is not authorized");
        }
        if (accounts.existsByRole(UserRole.ADMIN)) {
            throw new IllegalStateException("An administrator account already exists");
        }
        String email = request.getEmail().trim().toLowerCase();
        if (employees.existsByEmail(email) || accounts.existsByEmail(email)) {
            throw new IllegalStateException("Email is already registered");
        }
        Employee employee = new Employee();
        employee.setFirstName(request.getFirstName().trim());
        employee.setLastName(request.getLastName().trim());
        employee.setEmail(email);
        employee = employees.save(employee);
        UserAccount account = new UserAccount();
        account.setEmail(email);
        account.setPassword(encoder.encode(request.getPassword()));
        account.setEmployee(employee);
        account.setRole(UserRole.ADMIN);
        account.setEnabled(true);
        account.setAccountLocked(false);
        return response(accounts.save(account));
    }

    @Override
    @Transactional
    public ProvisionedUser provisionHr(ProvisionHr request) {
        return provisionEmployee(request.getFirstName(), request.getLastName(), request.getEmail(),
                request.getDepartmentId(), UserRole.HR);
    }

    @Override
    @Transactional
    public ProvisionedUser assignManager(Long employeeId) {
        UserAccount account = accounts.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not have a user account"));
        return provisioning.promoteToManager(account);
    }

    @Override
    @Transactional
    public ProvisionedUser resendActivation(Long employeeId) {
        UserAccount account = accounts.findByEmployeeId(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not have a user account"));
        return provisioning.resendInvitation(account);
    }

    @Override
    public void activate(Activate request) {
        provisioning.activate(request.getToken(), request.getPassword());
    }

    private ProvisionedUser provisionEmployee(String firstName, String lastName, String email,
                                              Long departmentId, UserRole role) {
        String normalizedEmail = email.trim().toLowerCase();
        if (employees.existsByEmail(normalizedEmail) || accounts.existsByEmail(normalizedEmail)) {
            throw new IllegalStateException("Email is already registered");
        }
        Employee employee = new Employee();
        employee.setFirstName(firstName.trim());
        employee.setLastName(lastName.trim());
        employee.setEmail(normalizedEmail);
        if (departmentId != null) {
            employee.setDepartment(departments.findById(departmentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Department does not exist with the given id: " + departmentId)));
        }
        return provisioning.createPending(employees.save(employee), role);
    }

    public Response login(Login l) {

        var a = accounts.findByEmail(l.getEmail())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid email or password"
                        )
                );

        if (!a.getEnabled()
                || a.getAccountLocked()
                || !encoder.matches(
                        l.getPassword(),
                        a.getPassword()
                )) {

            throw new IllegalArgumentException(
                    "Invalid email or password"
            );
        }

        a.setLastLoginAt(java.time.LocalDateTime.now());

        return response(accounts.save(a));
    }

    public User me() {
        return user(current());
    }

    public void changePassword(ChangePassword c) {

        var a = current();

        if (!encoder.matches(
                c.getCurrentPassword(),
                a.getPassword()
        )) {

            throw new IllegalArgumentException(
                    "Current password is incorrect"
            );
        }

        a.setPassword(
                encoder.encode(c.getNewPassword())
        );

        accounts.save(a);
    }

    private UserAccount current() {

        String email = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        return accounts.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User account does not exist"
                        )
                );
    }

    private User user(UserAccount a) {

        return new User(
                a.getId(),
                a.getEmail(),
                a.getRole(),
                a.getEmployee().getId(),
                a.getEnabled()
        );
    }

    private Response response(UserAccount a) {

        return new Response(
                jwt.generate(a),
                "Bearer",
                jwt.expiration(),
                user(a)
        );
    }
}
