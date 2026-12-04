package com.EMS.ems_backend.service;

import com.EMS.ems_backend.dto.LeaveDto;

import java.util.List;

public interface LeaveService {

    /** Apply for leave — always creates as PENDING */
    LeaveDto applyLeave(LeaveDto leaveDto);

    /** Return every leave record in the system */
    List<LeaveDto> getAllLeaves();

    /** Return a single leave by its ID */
    LeaveDto getLeaveById(Long leaveId);

    /** Return all leaves for a specific employee */
    List<LeaveDto> getLeavesByEmployee(Long employeeId);

    
    List<LeaveDto> getPendingLeavesForCurrentReviewer();

    
    LeaveDto approveLeave(Long leaveId);

    
    LeaveDto rejectLeave(Long leaveId);

    
    LeaveDto cancelLeave(Long leaveId, Long employeeId);
}
