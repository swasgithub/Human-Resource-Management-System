package com.EMS.ems_backend.repository;

import com.EMS.ems_backend.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.time.LocalDate;
import com.EMS.ems_backend.entity.AttendanceStatus;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByEmployeeId(Long employeeId);

    @Query("""
        SELECT COUNT(a)
        FROM Attendance a
        WHERE a.employee.id IN :employeeIds
        AND a.date = :date
        AND a.attendanceStatus = :status
    """)
    long countTeamAttendanceByStatus(
            @Param("employeeIds") List<Long> employeeIds,
            @Param("date") LocalDate date,
            @Param("status") AttendanceStatus status
    );

    long countByDateAndAttendanceStatus(
            LocalDate date,
            AttendanceStatus status
    );

    List<Attendance> findByEmployeeIdAndDateBetweenOrderByDateAsc(
            Long employeeId,
            LocalDate start,
            LocalDate end
    );

    List<Attendance> findByEmployeeIdAndDate(
            Long employeeId,
            LocalDate date
    );

    List<Attendance> findByEmployeeIdInAndDateOrderByCheckInDesc(
            List<Long> employeeIds,
            LocalDate date
    );
}
