package com.EMS.ems_backend.dto.dashboard;
import com.EMS.ems_backend.dto.*; import java.util.List;
public record HrDashboardDto(long totalEmployees, long activeEmployees, long totalDepartments, AttendanceSummaryDto todayAttendance, LeaveSummaryDto leaves, List<HolidayDto> upcomingHolidays, List<MeetingDto> upcomingMeetings, long unreadNotifications, List<DepartmentDistributionDto> departmentDistribution, List<LeaveDto> recentLeaves, List<AttendanceDto> recentAttendance) {}
