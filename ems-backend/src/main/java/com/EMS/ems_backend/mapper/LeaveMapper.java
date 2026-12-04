package com.EMS.ems_backend.mapper;

import com.EMS.ems_backend.dto.LeaveDto;
import com.EMS.ems_backend.entity.Employee;
import com.EMS.ems_backend.entity.Leave;

public class LeaveMapper {

    
    public static LeaveDto toDto(Leave leave) {
        LeaveDto dto = new LeaveDto();
        dto.setId(leave.getId());
        dto.setEmployeeId(leave.getEmployee().getId());
        dto.setEmployeeFirstName(leave.getEmployee().getFirstName());
        dto.setEmployeeLastName(leave.getEmployee().getLastName());
        dto.setLeaveType(leave.getLeaveType());
        dto.setStartDate(leave.getStartDate());
        dto.setEndDate(leave.getEndDate());
        dto.setReason(leave.getReason());
        dto.setStatus(leave.getStatus());
        dto.setAppliedAt(leave.getAppliedAt());
        dto.setReviewedAt(leave.getReviewedAt());
        return dto;
    }

   
    public static Leave toEntity(LeaveDto dto, Employee employee) {
        return new Leave(
                dto.getId(),
                employee,
                dto.getLeaveType(),
                dto.getStartDate(),
                dto.getEndDate(),
                dto.getReason(),
                dto.getStatus(),
                dto.getAppliedAt(),
                dto.getReviewedAt()
        );
    }
}
