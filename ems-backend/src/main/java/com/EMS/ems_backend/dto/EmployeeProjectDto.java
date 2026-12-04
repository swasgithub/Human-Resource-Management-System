package com.EMS.ems_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeProjectDto {

    private Long id;

    private Long employeeId;

    private Long projectId;

    @NotBlank(message = "Project role cannot be blank")
    private String projectRole;

    private LocalDate assignedDate;

    @Positive(message = "Allocated hours per week must be greater than 0")
    private Double allocatedHoursPerWeek;
}
