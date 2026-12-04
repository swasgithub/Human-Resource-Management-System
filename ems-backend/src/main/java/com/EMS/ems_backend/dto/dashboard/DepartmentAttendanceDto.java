package com.EMS.ems_backend.dto.dashboard;

/** Attendance percentage for one department in a manager's team. */
public record DepartmentAttendanceDto(String departmentName, long present, long total, double percentage) {}
