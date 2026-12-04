package com.EMS.ems_backend.dto;

import com.EMS.ems_backend.entity.EmploymentStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class EmployeeDto {
    private long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private EmploymentStatus employmentStatus;
    private Long departmentId;
    private String departmentName;
    private Long managerId;
    private String managerName;
    /** Returned only when a new pending employee is provisioned. Never persisted. */
    private String activationUrl;
}
