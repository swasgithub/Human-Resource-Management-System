package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.LeaveDto;
import com.EMS.ems_backend.service.LeaveService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@AllArgsConstructor
@RestController
public class LeaveController {

    private final LeaveService leaveService;

    // POST /api/leaves
    @PostMapping("/api/leaves")
    public ResponseEntity<LeaveDto> applyLeave(@Valid @RequestBody LeaveDto leaveDto) {
        LeaveDto created = leaveService.applyLeave(leaveDto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // GET /api/leaves — all leaves (Admin view)
    @GetMapping("/api/leaves")
    public ResponseEntity<List<LeaveDto>> getAllLeaves() {
        return ResponseEntity.ok(leaveService.getAllLeaves());
    }

    //GET /api/leaves/pending/my-queue
     
    @GetMapping("/api/leaves/pending/my-queue")
    public ResponseEntity<List<LeaveDto>> getPendingLeavesForReviewer() {
        return ResponseEntity.ok(leaveService.getPendingLeavesForCurrentReviewer());
    }

    // GET /api/leaves/{id} — single leave by ID
    @GetMapping("/api/leaves/{id}")
    public ResponseEntity<LeaveDto> getLeaveById(@PathVariable Long id) {
        return ResponseEntity.ok(leaveService.getLeaveById(id));
    }

    // GET /api/employees/{employeeId}/leaves — all leaves for one employee
    @GetMapping("/api/employees/{employeeId}/leaves")
    public ResponseEntity<List<LeaveDto>> getLeavesByEmployee(@PathVariable Long employeeId) {
        return ResponseEntity.ok(leaveService.getLeavesByEmployee(employeeId));
    }

  
    // PUT /api/leaves/{id}/approve
    
    @PutMapping("/api/leaves/{id}/approve")
    public ResponseEntity<LeaveDto> approveLeave(@PathVariable Long id) {
        return ResponseEntity.ok(leaveService.approveLeave(id));
    }

    //PUT /api/leaves/{id}/reject
     
    @PutMapping("/api/leaves/{id}/reject")
    public ResponseEntity<LeaveDto> rejectLeave(@PathVariable Long id) {
        return ResponseEntity.ok(leaveService.rejectLeave(id));
    }

    // PUT /api/leaves/{id}/cancel?employeeId=id
     
    @PutMapping("/api/leaves/{id}/cancel")
    public ResponseEntity<LeaveDto> cancelLeave(
            @PathVariable Long id,
            @RequestParam Long employeeId) {
        return ResponseEntity.ok(leaveService.cancelLeave(id, employeeId));
    }
}
