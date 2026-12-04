package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.*;
import com.EMS.ems_backend.entity.MeetingStatus;
import com.EMS.ems_backend.service.*;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/meetings")
@AllArgsConstructor
public class MeetingController {

    private final MeetingService meetingService;
    private final MeetingParticipantService participantService;

    
    // POST /api/meetings
     
    @PostMapping
    public ResponseEntity<MeetingDto> create(@Valid @RequestBody MeetingDto dto) {
        return new ResponseEntity<>(meetingService.createMeeting(dto), HttpStatus.CREATED);
    }

    
    //GET /api/meetings/invitable-employees
    
    @GetMapping("/invitable-employees")
    public ResponseEntity<List<EmployeeDto>> invitableEmployees() {
        return ResponseEntity.ok(meetingService.getInvitableEmployees());
    }

    
    @GetMapping
    public ResponseEntity<List<MeetingDto>> all() {
        return ResponseEntity.ok(meetingService.getAllMeetings());
    }

    // GET /api/meetings/mine 
    @GetMapping("/mine")
    public ResponseEntity<List<MeetingDto>> mine() {
        return ResponseEntity.ok(meetingService.getMyMeetings());
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<List<MeetingDto>> byDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(meetingService.getMeetingsByDate(date));
    }

    @GetMapping("/range")
    public ResponseEntity<List<MeetingDto>> range(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(meetingService.getMeetingsBetweenDates(startDate, endDate));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<MeetingDto>> byStatus(@PathVariable MeetingStatus status) {
        return ResponseEntity.ok(meetingService.getMeetingsByStatus(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MeetingDto> one(@PathVariable Long id) {
        participantService.ensureCurrentEmployeeIsParticipant(id);
        return ResponseEntity.ok(meetingService.getMeetingById(id));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<MeetingDto> complete(@PathVariable Long id) {
        return ResponseEntity.ok(meetingService.completeMeeting(id));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<MeetingDto> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(meetingService.cancelMeeting(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MeetingDto> update(@PathVariable Long id, @Valid @RequestBody MeetingDto dto) {
        return ResponseEntity.ok(meetingService.updateMeeting(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        meetingService.deleteMeeting(id);
        return ResponseEntity.ok("Meeting deleted successfully!");
    }

   
    // POST /api/meetings/{meetingId}/participants/{employeeId} — add a participant 
    @PostMapping("/{meetingId}/participants/{employeeId}")
    public ResponseEntity<MeetingParticipantDto> addParticipant(
            @PathVariable Long meetingId,
            @PathVariable Long employeeId,
            @RequestBody(required = false) MeetingParticipantDto dto) {
        return new ResponseEntity<>(
                participantService.addParticipant(meetingId, employeeId, dto),
                HttpStatus.CREATED
        );
    }

    /** GET /api/meetings/{meetingId}/participants */
    @GetMapping("/{meetingId}/participants")
    public ResponseEntity<List<MeetingParticipantDto>> participants(@PathVariable Long meetingId) {
        participantService.ensureCurrentEmployeeIsParticipant(meetingId);
        return ResponseEntity.ok(participantService.getParticipants(meetingId));
    }

    /** DELETE /api/meetings/{meetingId}/participants/{employeeId} */
    @DeleteMapping("/{meetingId}/participants/{employeeId}")
    public ResponseEntity<String> removeParticipant(
            @PathVariable Long meetingId, @PathVariable Long employeeId) {
        participantService.removeParticipant(meetingId, employeeId);
        return ResponseEntity.ok("Participant removed successfully!");
    }

    // PUT /api/meetings/{meetingId}/participants/{employeeId}/status
     
    @PutMapping("/{meetingId}/participants/{employeeId}/status")
    public ResponseEntity<MeetingParticipantDto> updateParticipant(
            @PathVariable Long meetingId,
            @PathVariable Long employeeId,
            @RequestBody MeetingParticipantDto dto) {
        return ResponseEntity.ok(
                participantService.updateParticipantStatus(meetingId, employeeId, dto));
    }
}
