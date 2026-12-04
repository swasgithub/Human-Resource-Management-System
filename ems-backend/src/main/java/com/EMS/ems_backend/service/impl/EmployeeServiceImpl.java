package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.EmployeeDto;
import com.EMS.ems_backend.dto.MyProfileUpdateDto;
import com.EMS.ems_backend.dto.ManagerAssignmentDto;
import com.EMS.ems_backend.entity.Employee;
import com.EMS.ems_backend.entity.Department;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.mapper.EmployeeMapper;
import com.EMS.ems_backend.repository.EmployeeRepository;
import com.EMS.ems_backend.repository.DepartmentRepository;
import com.EMS.ems_backend.service.EmployeeService;
import com.EMS.ems_backend.service.CurrentUserService;
import com.EMS.ems_backend.service.AccountProvisioningService;
import com.EMS.ems_backend.entity.UserRole;
import com.EMS.ems_backend.entity.UserAccount;
import com.EMS.ems_backend.repository.UserAccountRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Objects;

@Service
@AllArgsConstructor
public class EmployeeServiceImpl implements EmployeeService {
    private EmployeeRepository employeeRepository;
    private CurrentUserService currentUserService;
    private DepartmentRepository departmentRepository;
    private UserAccountRepository userAccountRepository;
    private AccountProvisioningService accountProvisioningService;

    @Override
    @Transactional
    public EmployeeDto createEmployee(EmployeeDto employeeDto) {

        String email = employeeDto.getEmail().trim().toLowerCase();
        if (employeeRepository.existsByEmail(email) || userAccountRepository.existsByEmail(email)) {
            throw new IllegalStateException("Email is already registered");
        }

        Employee employee= EmployeeMapper.tomapEmployee(employeeDto);
        employee.setEmail(email);
        employee.setDepartment(resolveDepartment(employeeDto.getDepartmentId()));
        Employee savedEmployee = employeeRepository.save(employee);
        var invitation = accountProvisioningService.createPending(savedEmployee, UserRole.EMPLOYEE);
        EmployeeDto result = EmployeeMapper.tomapEmployeeDto(savedEmployee);
        result.setActivationUrl(invitation.getActivationUrl());
        return result;
    }

    @Override
    public EmployeeDto getEmployeeById(Long employeeId) {
        Employee employee= employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not exist with the given id : "+ employeeId));

        return EmployeeMapper.tomapEmployeeDto(employee);
    }

    @Override
    public List<EmployeeDto> getAllEmployees() {
        List<Employee> employees = employeeRepository.findAll();

        return employees.stream().map((employee) -> EmployeeMapper.tomapEmployeeDto(employee)).collect(Collectors.toList());
    }

    @Override
    public List<EmployeeDto> getEligibleManagers() {
        return userAccountRepository.findByRoleAndEnabledTrueAndAccountLockedFalse(UserRole.MANAGER)
                .stream()
                .map(UserAccount::getEmployee)
                .map(EmployeeMapper::tomapEmployeeDto)
                .toList();
    }

    @Override
    @Transactional
    public EmployeeDto assignManager(Long employeeId, ManagerAssignmentDto assignment) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not exist with the given id: " + employeeId));
        if (assignment.managerEmployeeId() == null) {
            employee.setManager(null);
            return EmployeeMapper.tomapEmployeeDto(employeeRepository.save(employee));
        }
        Employee manager = employeeRepository.findById(assignment.managerEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Manager does not exist with the given id: " + assignment.managerEmployeeId()));
        if (Objects.equals(employee.getId(), manager.getId())) {
            throw new IllegalArgumentException("An employee cannot be their own manager");
        }
        UserAccount managerAccount = userAccountRepository.findByEmployeeId(manager.getId())
                .orElseThrow(() -> new IllegalArgumentException("Selected employee does not have a Manager account"));
        if (managerAccount.getRole() != UserRole.MANAGER || !managerAccount.getEnabled() || managerAccount.getAccountLocked()) {
            throw new IllegalArgumentException("Selected employee is not an active Manager");
        }

        Employee cursor = manager;
        while (cursor != null) {
            if (Objects.equals(cursor.getId(), employee.getId())) {
                throw new IllegalArgumentException("This assignment would create a reporting cycle");
            }
            cursor = cursor.getManager();
        }
        employee.setManager(manager);
        return EmployeeMapper.tomapEmployeeDto(employeeRepository.save(employee));
    }

    @Override
    @Transactional
    public EmployeeDto updateEmployee(Long employeeId, EmployeeDto updatedEmployee) {
        Employee employee= employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not exist with the given id : "+ employeeId));
        employee.setFirstName(updatedEmployee.getFirstName());
        employee.setLastName(updatedEmployee.getLastName());
        String email = updatedEmployee.getEmail().trim().toLowerCase();
        if (!employee.getEmail().equalsIgnoreCase(email) && employeeRepository.existsByEmail(email)) {
            throw new IllegalStateException("Email is already in use by another employee");
        }
        userAccountRepository.findByEmployeeId(employeeId).ifPresent(account -> {
            if (!account.getEmail().equalsIgnoreCase(email) && userAccountRepository.existsByEmail(email)) {
                throw new IllegalStateException("Email is already in use by another account");
            }
            account.setEmail(email);
            userAccountRepository.save(account);
        });
        employee.setEmail(email);
        if (updatedEmployee.getPhoneNumber() != null) {
            employee.setPhoneNumber(updatedEmployee.getPhoneNumber());
        }
        if (updatedEmployee.getEmploymentStatus() != null) {
            employee.setEmploymentStatus(updatedEmployee.getEmploymentStatus());
        }
        employee.setDepartment(resolveDepartment(updatedEmployee.getDepartmentId()));

        Employee updatedEmployeeObj =  employeeRepository.save(employee);

        return EmployeeMapper.tomapEmployeeDto(updatedEmployeeObj);
    }

    @Override
    public void deleteEmployee(Long employeeId) {
        Employee employee= employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee does not exist with the given id : "+ employeeId));

            employeeRepository.deleteById(employeeId);
    }

    @Override
    public List<EmployeeDto> getDirectReports() {
        Long managerId = currentUserService.getCurrentUser().getEmployee().getId();
        return employeeRepository.findByManagerId(managerId).stream()
                .map(EmployeeMapper::tomapEmployeeDto).collect(Collectors.toList());
    }

    @Override
    public EmployeeDto getMyProfile() {
        return EmployeeMapper.tomapEmployeeDto(currentUserService.getCurrentUser().getEmployee());
    }

    @Override
    @Transactional
    public EmployeeDto updateMyProfile(MyProfileUpdateDto profile) {
        // The employee is resolved from the JWT-backed security context; no client ID is used.
        var account = currentUserService.getCurrentUser();
        Employee employee = account.getEmployee();
        String email = profile.email().trim().toLowerCase();
        if (!employee.getEmail().equalsIgnoreCase(email) && employeeRepository.existsByEmail(email)) {
            throw new IllegalStateException("Email is already in use by another employee");
        }
        if (!account.getEmail().equalsIgnoreCase(email) && userAccountRepository.existsByEmail(email)) {
            throw new IllegalStateException("Email is already in use by another account");
        }
        employee.setFirstName(profile.firstName().trim());
        employee.setLastName(profile.lastName().trim());
        employee.setEmail(email);
        employee.setPhoneNumber(profile.phoneNumber() == null || profile.phoneNumber().isBlank()
                ? null
                : profile.phoneNumber().trim());
        account.setEmail(email);
        userAccountRepository.save(account);
        return EmployeeMapper.tomapEmployeeDto(employeeRepository.save(employee));
    }

    private Department resolveDepartment(Long departmentId) {
        if (departmentId == null) return null;
        return departmentRepository.findById(departmentId).orElseThrow(() ->
                new ResourceNotFoundException("Department does not exist with the given id: " + departmentId));
    }


}


