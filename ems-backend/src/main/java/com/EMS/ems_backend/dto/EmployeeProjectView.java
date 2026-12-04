package com.EMS.ems_backend.dto;

import com.EMS.ems_backend.entity.ProjectPriority;
import com.EMS.ems_backend.entity.ProjectStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

/**
 * Response DTO for GET /api/employees/{employeeId}/projects
 * Contains project info plus the employee's assignment details for that project.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeProjectView {

    private Long projectId;
    private String name;
    private String description;
    private LocalDate startDate;
    private LocalDate endDate;
    private ProjectStatus status;
    private ProjectPriority priority;
    private String projectRole;
    private Double allocatedHoursPerWeek;
}
