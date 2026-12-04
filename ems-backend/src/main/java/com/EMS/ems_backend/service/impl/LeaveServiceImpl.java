package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.LeaveDto;
import com.EMS.ems_backend.entity.*;
import com.EMS.ems_backend.exception.InvalidLeaveRequestException;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.mapper.LeaveMapper;
import com.EMS.ems_backend.repository.EmployeeRepository;
import com.EMS.ems_backend.repository.LeaveRepository;
import com.EMS.ems_backend.repository.UserAccountRepository;
import com.EMS.ems_backend.service.CurrentUserService;
import com.EMS.ems_backend.service.LeaveService;
import com.EMS.ems_backend.service.NotificationService;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class LeaveServiceImpl implements LeaveService {

    private final LeaveRepository leaveRepository;
    private final EmployeeRepository employeeRepository;
    private final UserAccountRepository userAccountRepository;
    private final CurrentUserService currentUserService;
    private final NotificationService notificationService;

   
    @Override
    public LeaveDto applyLeave(LeaveDto leaveDto) {

        //  Resolve the Employee entity
        Employee employee = findEmployeeOrThrow(leaveDto.getEmployeeId());

        // Validate dates
        validateDates(leaveDto.getStartDate(), leaveDto.getEndDate());

        // Overlap check
        checkForOverlap(employee.getId(), leaveDto.getStartDate(), leaveDto.getEndDate(), 0L);

        // Build the entity
        Leave leave = LeaveMapper.toEntity(leaveDto, employee);
        leave.setId(null);                      
        leave.setStatus(LeaveStatus.PENDING);   
        leave.setAppliedAt(LocalDateTime.now());
        leave.setReviewedAt(null);              

        Leave saved = leaveRepository.save(leave);
        notifyReviewers(saved);
        return LeaveMapper.toDto(saved);
    }

    
    @Override
    public List<LeaveDto> getAllLeaves() {
        return leaveRepository.findAll()
                .stream()
                .map(LeaveMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public LeaveDto getLeaveById(Long leaveId) {
        return LeaveMapper.toDto(findLeaveOrThrow(leaveId));
    }

    @Override
    public List<LeaveDto> getLeavesByEmployee(Long employeeId) {
        if (!employeeRepository.existsById(employeeId)) {
            throw new ResourceNotFoundException(
                    "Employee does not exist with the given id: " + employeeId);
        }
        return leaveRepository.findByEmployeeId(employeeId)
                .stream()
                .map(LeaveMapper::toDto)
                .collect(Collectors.toList());
    }

  
    @Override
    public List<LeaveDto> getPendingLeavesForCurrentReviewer() {
        UserAccount reviewer = currentUserService.getCurrentUser();
        UserRole role = reviewer.getRole();
        Long reviewerEmployeeId = reviewer.getEmployee().getId();

        List<Long> targetEmployeeIds;

        switch (role) {
            case MANAGER -> {
                // Direct reports of this manager
                targetEmployeeIds = employeeRepository
                        .findByManagerId(reviewerEmployeeId)
                        .stream()
                        .map(e -> e.getId())
                        .collect(Collectors.toList());
            }
            case HR -> {
                // All users with role = MANAGER
                targetEmployeeIds = userAccountRepository
                        .findByRoleAndEnabledTrueAndAccountLockedFalse(UserRole.MANAGER)
                        .stream()
                        .map(ua -> ua.getEmployee().getId())
                        .collect(Collectors.toList());
            }
            case ADMIN -> {
                // All users with role = HR
                targetEmployeeIds = userAccountRepository
                        .findByRoleAndEnabledTrueAndAccountLockedFalse(UserRole.HR)
                        .stream()
                        .map(ua -> ua.getEmployee().getId())
                        .collect(Collectors.toList());
            }
            default ->
                // EMPLOYEE role has nothing to approve
                    targetEmployeeIds = List.of();
        }

        if (targetEmployeeIds.isEmpty()) {
            return List.of();
        }

        return leaveRepository.findByStatusAndEmployeeIdIn(LeaveStatus.PENDING, targetEmployeeIds)
                .stream()
                .map(LeaveMapper::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public LeaveDto approveLeave(Long leaveId) {
        Leave leave = findLeaveOrThrow(leaveId);
        assertCanReview(leave);

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new InvalidLeaveRequestException(
                    "Only PENDING leaves can be approved. Current status: " + leave.getStatus());
        }

        leave.setStatus(LeaveStatus.APPROVED);
        leave.setReviewedAt(LocalDateTime.now());

        Leave saved = leaveRepository.save(leave);
        notifyApplicant(saved, "Leave request approved",
                "Your " + saved.getLeaveType() + " leave request from "
                        + saved.getStartDate() + " to " + saved.getEndDate() + " was approved.");
        return LeaveMapper.toDto(saved);
    }

    
    @Override
    public LeaveDto rejectLeave(Long leaveId) {
        Leave leave = findLeaveOrThrow(leaveId);
        assertCanReview(leave);

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new InvalidLeaveRequestException(
                    "Only PENDING leaves can be rejected. Current status: " + leave.getStatus());
        }

        leave.setStatus(LeaveStatus.REJECTED);
        leave.setReviewedAt(LocalDateTime.now());

        Leave saved = leaveRepository.save(leave);
        notifyApplicant(saved, "Leave request rejected",
                "Your " + saved.getLeaveType() + " leave request from "
                        + saved.getStartDate() + " to " + saved.getEndDate() + " was rejected.");
        return LeaveMapper.toDto(saved);
    }

  
    @Override
    public LeaveDto cancelLeave(Long leaveId, Long employeeId) {
        Leave leave = findLeaveOrThrow(leaveId);

        // Ownership check
        if (employeeId == null || leave.getEmployee().getId() != employeeId) {
            throw new InvalidLeaveRequestException(
                    "Employee with id " + employeeId + " does not own this leave request");
        }

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new InvalidLeaveRequestException(
                    "Only PENDING leaves can be cancelled. Current status: " + leave.getStatus());
        }

        leave.setStatus(LeaveStatus.CANCELLED);
        // reviewedAt is NOT set on cancel — the employee cancelled it, not a reviewer

        return LeaveMapper.toDto(leaveRepository.save(leave));
    }

 
    private void assertCanReview(Leave leave) {
        UserAccount reviewer = currentUserService.getCurrentUser();
        long reviewerEmployeeId = reviewer.getEmployee().getId();
        long applicantEmployeeId = leave.getEmployee().getId();

        // Nobody approves their own leave
        if (reviewerEmployeeId == applicantEmployeeId) {
            throw new InvalidLeaveRequestException("You cannot approve or reject your own leave request.");
        }

        UserRole role = reviewer.getRole();

        switch (role) {
            case MANAGER -> {
                // The applicant must be a direct report of this manager
                Employee applicant = leave.getEmployee();
                if (applicant.getManager() == null
                        || applicant.getManager().getId() != reviewerEmployeeId) {
                    throw new InvalidLeaveRequestException(
                            "You can only review leave requests of your direct reports.");
                }
            }
            case HR -> {
                // The applicant must have role = MANAGER
                UserAccount applicantAccount = userAccountRepository
                        .findByEmployeeId(applicantEmployeeId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "No user account found for employee id: " + applicantEmployeeId));
                if (applicantAccount.getRole() != UserRole.MANAGER) {
                    throw new InvalidLeaveRequestException(
                            "HR can only review leave requests submitted by Managers.");
                }
            }
            case ADMIN -> {
                // The applicant must have role = HR
                UserAccount applicantAccount = userAccountRepository
                        .findByEmployeeId(applicantEmployeeId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "No user account found for employee id: " + applicantEmployeeId));
                if (applicantAccount.getRole() != UserRole.HR) {
                    throw new InvalidLeaveRequestException(
                            "Admin can only review leave requests submitted by HR members.");
                }
            }
            default ->
                    throw new InvalidLeaveRequestException(
                            "You do not have permission to approve or reject leave requests.");
        }
    }

  

    private Employee findEmployeeOrThrow(Long employeeId) {
        return employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee does not exist with the given id: " + employeeId));
    }

    private Leave findLeaveOrThrow(Long leaveId) {
        return leaveRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Leave does not exist with the given id: " + leaveId));
    }

    private void notifyReviewers(Leave leave) {
        UserAccount applicant = userAccountRepository.findByEmployeeId(leave.getEmployee().getId())
                .orElse(null);
        if (applicant == null) return;

        String title = "New leave request";
        String message = leave.getEmployee().getFirstName() + " submitted a " + leave.getLeaveType()
                + " leave request from " + leave.getStartDate() + " to " + leave.getEndDate() + ".";

        if (applicant.getRole() == UserRole.EMPLOYEE && leave.getEmployee().getManager() != null) {
            userAccountRepository.findByEmployeeId(leave.getEmployee().getManager().getId())
                    .ifPresent(reviewer -> notificationService.createNotification(
                            reviewer, title, message, NotificationType.LEAVE, "LEAVE", leave.getId()));
            return;
        }

        UserRole reviewerRole = applicant.getRole() == UserRole.MANAGER ? UserRole.HR
                : applicant.getRole() == UserRole.HR ? UserRole.ADMIN : null;
        if (reviewerRole != null) {
            userAccountRepository.findByRoleAndEnabledTrueAndAccountLockedFalse(reviewerRole)
                    .forEach(reviewer -> notificationService.createNotification(
                            reviewer, title, message, NotificationType.LEAVE, "LEAVE", leave.getId()));
        }
    }

    private void notifyApplicant(Leave leave, String title, String message) {
        userAccountRepository.findByEmployeeId(leave.getEmployee().getId())
                .ifPresent(applicant -> notificationService.createNotification(
                        applicant, title, message, NotificationType.LEAVE, "LEAVE", leave.getId()));
    }

    
    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (startDate == null) {
            throw new IllegalArgumentException("Start date cannot be null");
        }
        if (endDate == null) {
            throw new IllegalArgumentException("End date cannot be null");
        }
        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException(
                    "Start date (" + startDate + ") cannot be after end date (" + endDate + ")");
        }
    }

    private void checkForOverlap(Long employeeId, LocalDate startDate, LocalDate endDate,
                                  Long excludeLeaveId) {
        List<Leave> overlapping = leaveRepository.findOverlappingLeaves(
                employeeId, startDate, endDate, excludeLeaveId);

        if (!overlapping.isEmpty()) {
            Leave conflict = overlapping.get(0);
            throw new InvalidLeaveRequestException(
                    "Leave request overlaps with an existing " + conflict.getStatus()
                    + " leave from " + conflict.getStartDate() + " to " + conflict.getEndDate());
        }
    }
}
