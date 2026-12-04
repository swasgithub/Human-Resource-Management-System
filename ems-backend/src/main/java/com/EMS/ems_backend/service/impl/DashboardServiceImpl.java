package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.*;
import com.EMS.ems_backend.dto.dashboard.*;
import com.EMS.ems_backend.entity.*;
import com.EMS.ems_backend.mapper.*;
import com.EMS.ems_backend.repository.*;
import com.EMS.ems_backend.service.*;

import lombok.AllArgsConstructor;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@AllArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final CurrentUserService current;
    private final EmployeeRepository employees;
    private final UserAccountRepository users;
    private final DepartmentRepository departments;
    private final AttendanceRepository attendance;
    private final LeaveRepository leaves;
    private final EmployeeProjectRepository assignments;
    private final ProjectRepository projects;
    private final HolidayRepository holidays;
    private final MeetingRepository meetings;
    private final NotificationRepository notifications;

    public Object getDashboard() {

        UserAccount u = current.getCurrentUser();

        return switch (u.getRole()) {
            case ADMIN -> admin(u);
            case HR -> hr(u);
            case MANAGER -> manager(u);
            case EMPLOYEE -> employee(u);
        };
    }

    private AdminDashboardDto admin(UserAccount u) {

        return new AdminDashboardDto(
                employees.count(),
                users.countByEnabledTrue(),
                departments.count(),
                projectSummary(),
                leaveSummary(),
                attendanceSummary(null),
                upcomingHolidays(),
                orgMeetings(),
                unread(u),
                departments(),
                projectStatuses(),
                chart(null)
        );
    }

    private HrDashboardDto hr(UserAccount u) {

        return new HrDashboardDto(
                employees.count(),
                users.countByEnabledTrue(),
                departments.count(),
                attendanceSummary(null),
                leaveSummary(),
                upcomingHolidays(),
                orgMeetings(),
                unread(u),
                departments(),
                leaves.findByStatus(LeaveStatus.PENDING)
                        .stream()
                        .limit(10)
                        .map(LeaveMapper::toDto)
                        .toList(),
                attendance.findAll(PageRequest.of(0, 10))
                        .stream()
                        .map(AttendanceMapper::mapToAttendanceDto)
                        .toList()
        );
    }

    private ManagerDashboardDto manager(UserAccount u) {

        List<Long> ids = employees
                .findByManagerId(u.getEmployee().getId())
                .stream()
                .map(Employee::getId)
                .toList();

        if (ids.isEmpty()) {
            return new ManagerDashboardDto(
                    0,
                    0,
                    0,
                    0,
                    0,
                    0,
                    unread(u),
                    List.of(),
                    List.of(),
                    List.of(),
                    List.of(),
                    List.of(),
                    List.of()
            );
        }

        AttendanceSummaryDto a = attendanceSummary(ids);

        Map<ProjectStatus, Long> s = teamStatuses(ids);

        return new ManagerDashboardDto(
                ids.size(),
                a.present(),
                a.absent(),
                a.late(),
                leaves.countByEmployeeIdInAndStatus(
                        ids,
                        LeaveStatus.PENDING
                ),
                s.getOrDefault(
                        ProjectStatus.IN_PROGRESS,
                        0L
                ),
                unread(u),
                meetings.findUpcomingForEmployees(
                                ids,
                                LocalDate.now()
                        )
                        .stream()
                        .limit(5)
                        .map(MeetingMapper::toDto)
                        .toList(),
                chart(ids),
                toStatuses(s),
                departmentAttendance(ids),
                recentActivity(ids),
                leaves.findByStatusAndEmployeeIdIn(LeaveStatus.PENDING, ids).stream()
                        .limit(4)
                        .map(LeaveMapper::toDto)
                        .toList()
        );
    }

    private EmployeeDashboardDto employee(UserAccount u) {

        Employee e = u.getEmployee();
        LocalDate now = LocalDate.now();

        List<Attendance> month = attendance
                .findByEmployeeIdAndDateBetweenOrderByDateAsc(
                        e.getId(),
                        now.withDayOfMonth(1),
                        now.withDayOfMonth(
                                now.lengthOfMonth()
                        )
                );

        AttendanceDto today = attendance
                .findByEmployeeIdAndDate(
                        e.getId(),
                        now
                )
                .stream()
                .findFirst()
                .map(AttendanceMapper::mapToAttendanceDto)
                .orElse(null);

        AttendanceSummaryDto sum =
                new AttendanceSummaryDto(
                        month.stream()
                                .filter(a ->
                                        a.getAttendanceStatus()
                                                == AttendanceStatus.PRESENT
                                )
                                .count(),

                        month.stream()
                                .filter(a ->
                                        a.getAttendanceStatus()
                                                == AttendanceStatus.ABSENT
                                )
                                .count(),

                        0,

                        month.size()
                );

        return new EmployeeDashboardDto(
                emp(e),

                e.getDepartment() == null
                        ? null
                        : e.getDepartment().getDepartmentName(),

                today,
                sum,

                assignments.findByEmployeeId(e.getId())
                        .stream()
                        .map(EmployeeProject::getProject)
                        .filter(Objects::nonNull)
                        .map(ProjectMapper::toDto)
                        .toList(),

                leaves.countByEmployeeIdAndStatus(
                        e.getId(),
                        LeaveStatus.PENDING
                ),

                leaves.countByEmployeeIdAndStatus(
                        e.getId(),
                        LeaveStatus.APPROVED
                ),

                upcomingHolidays(),

                meetings.findUpcomingForEmployee(
                                e.getId(),
                                now
                        )
                        .stream()
                        .limit(5)
                        .map(MeetingMapper::toDto)
                        .toList(),

                unread(u)
        );
    }

    private AttendanceSummaryDto attendanceSummary(
            List<Long> ids) {

        LocalDate d = LocalDate.now();

        long p = ids == null
                ? attendance.countByDateAndAttendanceStatus(
                        d,
                        AttendanceStatus.PRESENT
                )
                : attendance.countTeamAttendanceByStatus(
                        ids,
                        d,
                        AttendanceStatus.PRESENT
                );

        long a = ids == null
                ? attendance.countByDateAndAttendanceStatus(
                        d,
                        AttendanceStatus.ABSENT
                )
                : attendance.countTeamAttendanceByStatus(
                        ids,
                        d,
                        AttendanceStatus.ABSENT
                );

        return new AttendanceSummaryDto(
                p,
                a,
                0,
                p + a
        );
    }

    private ProjectSummaryDto projectSummary() {

        return new ProjectSummaryDto(
                projects.count(),
                projects.countByStatus(
                        ProjectStatus.IN_PROGRESS
                ),
                projects.countByStatus(
                        ProjectStatus.COMPLETED
                )
        );
    }

    private LeaveSummaryDto leaveSummary() {

        return new LeaveSummaryDto(
                leaves.countByStatus(LeaveStatus.PENDING),
                leaves.countByStatus(LeaveStatus.APPROVED),
                leaves.countByStatus(LeaveStatus.REJECTED)
        );
    }

    private long unread(UserAccount u) {

        return notifications.countByUserIdAndIsReadFalse(
                u.getId()
        );
    }

    private List<HolidayDto> upcomingHolidays() {

        LocalDate d = LocalDate.now();

        return holidays
                .findByDateBetweenOrderByDateAsc(
                        d,
                        d.plusMonths(3)
                )
                .stream()
                .limit(5)
                .map(HolidayMapper::toDto)
                .toList();
    }

    private List<MeetingDto> orgMeetings() {

        return meetings
                .findByMeetingDateGreaterThanEqualAndStatusOrderByMeetingDateAscStartTimeAsc(
                        LocalDate.now(),
                        MeetingStatus.SCHEDULED
                )
                .stream()
                .limit(5)
                .map(MeetingMapper::toDto)
                .toList();
    }

    private List<DepartmentDistributionDto> departments() {

        return departments
                .findAll()
                .stream()
                .map(d ->
                        new DepartmentDistributionDto(
                                d.getId(),
                                d.getDepartmentName(),
                                employees.countByDepartmentId(
                                        d.getId()
                                )
                        )
                )
                .toList();
    }

    private List<ProjectStatusDistributionDto> projectStatuses() {

        Map<ProjectStatus, Long> m =
                new EnumMap<>(ProjectStatus.class);

        for (ProjectStatus s : ProjectStatus.values()) {
            m.put(
                    s,
                    projects.countByStatus(s)
            );
        }

        return toStatuses(m);
    }

    private Map<ProjectStatus, Long> teamStatuses(
            List<Long> ids) {

        Map<ProjectStatus, Long> m =
                new EnumMap<>(ProjectStatus.class);

        assignments.findByEmployeeIdIn(ids)
                .stream()
                .map(EmployeeProject::getProject)
                .filter(Objects::nonNull)
                .collect(
                        java.util.stream.Collectors.toMap(
                                Project::getId,
                                p -> p,
                                (a, b) -> a
                        )
                )
                .values()
                .forEach(p ->
                        m.merge(
                                p.getStatus(),
                                1L,
                                Long::sum
                        )
                );

        return m;
    }

    private List<ProjectStatusDistributionDto> toStatuses(
            Map<ProjectStatus, Long> m) {

        return Arrays.stream(ProjectStatus.values())
                .map(s ->
                        new ProjectStatusDistributionDto(
                                s,
                                m.getOrDefault(s, 0L)
                        )
                )
                .toList();
    }

    private List<ChartDataDto> chart(
            List<Long> ids) {

        AttendanceSummaryDto a =
                attendanceSummary(ids);

        return List.of(
                new ChartDataDto(
                        "PRESENT",
                        a.present()
                ),
                new ChartDataDto(
                        "ABSENT",
                        a.absent()
                ),
                new ChartDataDto(
                        "LATE",
                        a.late()
                )
        );
    }

    private List<DepartmentAttendanceDto> departmentAttendance(List<Long> ids) {
        LocalDate today = LocalDate.now();
        Map<String, List<Employee>> byDepartment = employees.findAllById(ids).stream()
                .collect(java.util.stream.Collectors.groupingBy(e ->
                        e.getDepartment() == null ? "Unassigned" : e.getDepartment().getDepartmentName(),
                        LinkedHashMap::new,
                        java.util.stream.Collectors.toList()));
        Map<Long, AttendanceStatus> statuses = attendance.findByEmployeeIdInAndDateOrderByCheckInDesc(ids, today)
                .stream().collect(java.util.stream.Collectors.toMap(
                        a -> a.getEmployee().getId(), Attendance::getAttendanceStatus, (first, ignored) -> first));
        return byDepartment.entrySet().stream().map(entry -> {
            long total = entry.getValue().size();
            long present = entry.getValue().stream()
                    .filter(e -> statuses.get(e.getId()) == AttendanceStatus.PRESENT).count();
            return new DepartmentAttendanceDto(entry.getKey(), present, total,
                    total == 0 ? 0 : Math.round((present * 1000.0) / total) / 10.0);
        }).toList();
    }

    private List<RecentActivityDto> recentActivity(List<Long> ids) {
        return attendance.findByEmployeeIdInAndDateOrderByCheckInDesc(ids, LocalDate.now()).stream()
                .limit(6)
                .map(a -> {
                    Employee e = a.getEmployee();
                    String department = e.getDepartment() == null ? "Unassigned" : e.getDepartment().getDepartmentName();
                    return new RecentActivityDto(e.getId(), e.getFirstName() + " " + e.getLastName(), department,
                            a.getAttendanceStatus(), a.getCheckIn());
                }).toList();
    }

    private EmployeeSummaryDto emp(Employee e) {

        return new EmployeeSummaryDto(
                e.getId(),
                e.getFirstName(),
                e.getLastName(),
                e.getEmail(),
                e.getDepartment() == null
                        ? null
                        : e.getDepartment().getDepartmentName()
        );
    }
}
