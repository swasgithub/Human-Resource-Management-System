package com.EMS.ems_backend.repository;

import com.EMS.ems_backend.entity.Leave;
import com.EMS.ems_backend.entity.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LeaveRepository extends JpaRepository<Leave, Long> {

    //GET /api/employees/{employeeId}/leaves
    
    List<Leave> findByEmployeeId(Long employeeId);

    //GET /api/leaves/pending (pass LeaveStatus.PENDING)
   
    List<Leave> findByStatus(LeaveStatus status);
    List<Leave> findByStatusAndEmployeeIdIn(LeaveStatus status, List<Long> employeeIds);
    long countByEmployeeIdInAndStatus(List<Long> employeeIds, LeaveStatus status);
    long countByStatus(LeaveStatus status);
    long countByEmployeeIdAndStatus(Long employeeId, LeaveStatus status);

    
    List<Leave> findByEmployeeIdAndStatus(Long employeeId, LeaveStatus status);

    List<Leave> findByStartDateBetween(LocalDate from, LocalDate to);

    List<Leave> findByEndDateBetween(LocalDate from, LocalDate to);

    @Query("""
            SELECT l FROM Leave l
            WHERE l.employee.id = :employeeId
              AND l.id <> :excludeLeaveId
              AND l.status IN ('PENDING', 'APPROVED')
              AND l.startDate <= :endDate
              AND l.endDate   >= :startDate
            """)
    List<Leave> findOverlappingLeaves(
            @Param("employeeId")     Long employeeId,
            @Param("startDate")      LocalDate startDate,
            @Param("endDate")        LocalDate endDate,
            @Param("excludeLeaveId") Long excludeLeaveId
    );
}
