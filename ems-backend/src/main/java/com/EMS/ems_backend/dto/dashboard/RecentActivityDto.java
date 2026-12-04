package com.EMS.ems_backend.dto.dashboard;

import com.EMS.ems_backend.entity.AttendanceStatus;
import java.time.LocalTime;

/** A concise employee activity item for the manager dashboard. */
public record RecentActivityDto(Long employeeId, String employeeName, String departmentName,
                                AttendanceStatus status, LocalTime checkIn) {}
