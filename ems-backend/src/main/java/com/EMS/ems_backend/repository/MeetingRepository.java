package com.EMS.ems_backend.repository;

import com.EMS.ems_backend.entity.*;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {

    List<Meeting> findByOrganizerIdOrderByMeetingDateAscStartTimeAsc(
            Long employeeId
    );

    List<Meeting> findByMeetingDateOrderByStartTimeAsc(
            LocalDate date
    );

    List<Meeting> findByMeetingDateBetweenOrderByMeetingDateAscStartTimeAsc(
            LocalDate startDate,
            LocalDate endDate
    );

    List<Meeting> findByStatusOrderByMeetingDateAscStartTimeAsc(
            MeetingStatus status
    );

    List<Meeting> findByMeetingDateGreaterThanEqualAndStatusOrderByMeetingDateAscStartTimeAsc(
            LocalDate date,
            MeetingStatus status
    );

    @Query("""
        SELECT DISTINCT m
        FROM Meeting m
        LEFT JOIN m.participants p
        WHERE m.status = 'SCHEDULED'
        AND m.meetingDate >= :date
        AND (
            m.organizer.id = :employeeId
            OR p.employee.id = :employeeId
        )
        ORDER BY m.meetingDate ASC, m.startTime ASC
        """)
    List<Meeting> findUpcomingForEmployee(
            @Param("employeeId") Long employeeId,
            @Param("date") LocalDate date
    );

    @Query("""
        SELECT DISTINCT m
        FROM Meeting m
        LEFT JOIN m.participants p
        WHERE m.status = 'SCHEDULED'
        AND m.meetingDate >= :date
        AND (
            m.organizer.id IN :employeeIds
            OR p.employee.id IN :employeeIds
        )
        ORDER BY m.meetingDate ASC, m.startTime ASC
        """)
    List<Meeting> findUpcomingForEmployees(
            @Param("employeeIds") List<Long> employeeIds,
            @Param("date") LocalDate date
    );

    @Query("""
        SELECT m
        FROM Meeting m
        WHERE m.organizer.id = :organizerId
        AND m.meetingDate = :meetingDate
        AND m.status = 'SCHEDULED'
        AND m.id <> :excludeMeetingId
        AND m.startTime < :endTime
        AND m.endTime > :startTime
        """)
    List<Meeting> findOrganizerConflicts(
            @Param("organizerId") Long organizerId,
            @Param("meetingDate") LocalDate meetingDate,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("excludeMeetingId") Long excludeMeetingId
    );
}