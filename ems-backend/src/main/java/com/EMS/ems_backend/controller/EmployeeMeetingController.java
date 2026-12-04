package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.MeetingDto;
import com.EMS.ems_backend.service.MeetingService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin("*") 
@RestController 
@RequestMapping("/api/employees") 
@AllArgsConstructor
public class EmployeeMeetingController {
    private final MeetingService meetingService;
    @GetMapping("/{employeeId}/meetings") 
    public ResponseEntity<List<MeetingDto>> meetings(@PathVariable Long employeeId) { 
        return ResponseEntity.ok(meetingService.getParticipantMeetings(employeeId)); 
    }
    
    @GetMapping("/{employeeId}/organized-meetings") 
    public ResponseEntity<List<MeetingDto>> organizedMeetings(@PathVariable Long employeeId) { 
        return ResponseEntity.ok(meetingService.getMeetingsByOrganizer(employeeId)); 
    }
}
