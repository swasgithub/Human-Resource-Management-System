package com.EMS.ems_backend.dto;

import com.EMS.ems_backend.entity.LeaveStatus;
import com.EMS.ems_backend.entity.LeaveType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LeaveDto {

    private Long id;

    @NotNull(message = "Employee ID cannot be null")
    private Long employeeId;

    /** Read-only — populated by the service/mapper, never from client input. */
    private String employeeFirstName;
    private String employeeLastName;

    @NotNull(message = "Leave type cannot be null")
    private LeaveType leaveType;

    @NotNull(message = "Start date cannot be null")
    private LocalDate startDate;

    @NotNull(message = "End date cannot be null")
    private LocalDate endDate;

    @NotBlank(message = "Reason cannot be blank")
    private String reason;

    private LeaveStatus status;

    private LocalDateTime appliedAt;

    private LocalDateTime reviewedAt;
}
