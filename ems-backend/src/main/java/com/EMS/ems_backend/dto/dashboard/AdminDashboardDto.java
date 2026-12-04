package com.EMS.ems_backend.dto.dashboard;
import com.EMS.ems_backend.dto.*; import java.util.List;
public record AdminDashboardDto(long totalEmployees, long activeEmployees, long totalDepartments, ProjectSummaryDto projects, LeaveSummaryDto leaves, AttendanceSummaryDto todayAttendance, List<HolidayDto> upcomingHolidays, List<MeetingDto> upcomingMeetings, long unreadNotifications, List<DepartmentDistributionDto> departmentDistribution, List<ProjectStatusDistributionDto> projectStatusDistribution, List<ChartDataDto> attendanceChart) {}
