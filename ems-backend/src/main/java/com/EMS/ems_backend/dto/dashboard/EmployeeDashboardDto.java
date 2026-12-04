package com.EMS.ems_backend.dto.dashboard;
import com.EMS.ems_backend.dto.*; import java.util.List;
public record EmployeeDashboardDto(EmployeeSummaryDto employee, String departmentName, AttendanceDto todayAttendance, AttendanceSummaryDto currentMonthAttendance, List<ProjectDto> assignedProjects, long pendingLeaves, long approvedLeaves, List<HolidayDto> upcomingHolidays, List<MeetingDto> upcomingMeetings, long unreadNotifications) {}
