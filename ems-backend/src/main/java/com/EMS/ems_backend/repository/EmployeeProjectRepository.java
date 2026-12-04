package com.EMS.ems_backend.repository;

import com.EMS.ems_backend.entity.EmployeeProject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface EmployeeProjectRepository extends JpaRepository<EmployeeProject, Long> {

    //  GET /api/projects/{projectId}/employees
    
    List<EmployeeProject> findByProjectId(Long projectId);

    // GET /api/employees/{employeeId}/projects
     
    List<EmployeeProject> findByEmployeeId(Long employeeId);
    List<EmployeeProject> findByEmployeeIdIn(List<Long> employeeIds);

    
    Optional<EmployeeProject> findByEmployeeIdAndProjectId(Long employeeId, Long projectId);

   
    @Modifying
    @Transactional
    @Query("DELETE FROM EmployeeProject ep WHERE ep.project.id = :projectId")
    void deleteByProjectId(@Param("projectId") Long projectId);
}
