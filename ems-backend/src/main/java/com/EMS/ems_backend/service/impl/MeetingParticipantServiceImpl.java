package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.MeetingParticipantDto;
import com.EMS.ems_backend.entity.*;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.mapper.MeetingParticipantMapper;
import com.EMS.ems_backend.repository.*;
import com.EMS.ems_backend.service.MeetingParticipantService;
import com.EMS.ems_backend.service.CurrentUserService;
import com.EMS.ems_backend.service.NotificationService;

import lombok.AllArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@AllArgsConstructor
public class MeetingParticipantServiceImpl implements MeetingParticipantService {

    private final MeetingRepository meetingRepository;
    private final MeetingParticipantRepository participantRepository;
    private final EmployeeRepository employeeRepository;
    private final UserAccountRepository userAccountRepository;
    private final CurrentUserService currentUserService;
    private final NotificationService notificationService;

    @Override
    public MeetingParticipantDto addParticipant(Long meetingId, Long employeeId, MeetingParticipantDto dto) {
        Meeting meeting = findMeeting(meetingId);
        Employee employee = findEmployee(employeeId);

        // Ensure the caller may manage this meeting's participants
        assertCanManageParticipants(meeting, employeeId);

        if (participantRepository.existsByMeetingIdAndEmployeeId(meetingId, employeeId)) {
            throw new IllegalStateException("Employee is already a participant in this meeting");
        }

        MeetingParticipant participant = new MeetingParticipant();
        participant.setMeeting(meeting);
        participant.setEmployee(employee);
        participant.setStatus(
                dto == null || dto.getStatus() == null
                        ? ParticipantStatus.INVITED
                        : dto.getStatus()
        );

        MeetingParticipant saved = participantRepository.save(participant);
        if (saved.getStatus() == ParticipantStatus.INVITED) {
            notifyInvitee(meeting, employee);
        }
        return MeetingParticipantMapper.toDto(saved);
    }

    @Override
    public List<MeetingParticipantDto> getParticipants(Long meetingId) {
        ensureCurrentEmployeeIsParticipant(meetingId);
        return participantRepository.findByMeetingId(meetingId)
                .stream()
                .map(MeetingParticipantMapper::toDto)
                .toList();
    }

    @Override
    public void removeParticipant(Long meetingId, Long employeeId) {
        participantRepository.delete(findParticipant(meetingId, employeeId));
    }

    @Override
    public MeetingParticipantDto updateParticipantStatus(Long meetingId, Long employeeId, MeetingParticipantDto dto) {
        if (dto == null || dto.getStatus() == null) {
            throw new IllegalArgumentException("Participant status is required");
        }

        assertCurrentEmployee(employeeId);
        MeetingParticipant participant = findParticipant(meetingId, employeeId);

        if (participant.getStatus() != ParticipantStatus.INVITED
                && dto.getStatus() == ParticipantStatus.INVITED) {
            throw new IllegalStateException(
                    "Accepted or declined participants cannot be moved back to INVITED");
        }

        participant.setStatus(dto.getStatus());
        MeetingParticipant saved = participantRepository.save(participant);
        notifyOrganizerOfResponse(saved);
        return MeetingParticipantMapper.toDto(saved);
    }

  
    @Override
    public void ensureCurrentEmployeeIsParticipant(Long meetingId) {
        long employeeId = currentUserService.getCurrentUser().getEmployee().getId();
        findParticipant(meetingId, employeeId);
    }


    private void assertCanManageParticipants(Meeting meeting, Long inviteeId) {
        UserAccount caller = currentUserService.getCurrentUser();
        UserRole role = caller.getRole();
        long callerEmployeeId = caller.getEmployee().getId();

        if (role == UserRole.ADMIN) return; 
        // Must be the organizer
        if (meeting.getOrganizer().getId() != callerEmployeeId) {
            throw new AccessDeniedException("Only the meeting organizer may add participants.");
        }

        if (role == UserRole.MANAGER) {
            // Manager may only invite their direct reports
            boolean isDirect = employeeRepository.findByManagerId(callerEmployeeId)
                    .stream()
                    .anyMatch(e -> e.getId() == inviteeId);
            if (!isDirect && inviteeId != callerEmployeeId) {
                throw new AccessDeniedException(
                        "Managers may only invite their direct reports.");
            }
        }
        // HR has no further restriction 
    }

    private void assertCurrentEmployee(Long employeeId) {
        long currentId = currentUserService.getCurrentUser().getEmployee().getId();
        if (currentId != employeeId) {
            throw new AccessDeniedException("You can only update your own meeting response");
        }
    }

    private Meeting findMeeting(Long id) {
        return meetingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Meeting does not exist with the given id: " + id));
    }

    private Employee findEmployee(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Employee does not exist with the given id: " + id));
    }

    private MeetingParticipant findParticipant(Long meetingId, Long employeeId) {
        findMeeting(meetingId);
        return participantRepository.findByMeetingIdAndEmployeeId(meetingId, employeeId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Participant does not exist for this meeting and employee"));
    }

    private void notifyInvitee(Meeting meeting, Employee employee) {
        userAccountRepository.findByEmployeeId(employee.getId())
                .ifPresent(account -> notificationService.createNotification(
                        account,
                        "Meeting invitation",
                        "You were invited to \"" + meeting.getTitle() + "\" on "
                                + meeting.getMeetingDate() + " at " + meeting.getStartTime() + ".",
                        NotificationType.MEETING, "MEETING", meeting.getId()));
    }

    private void notifyOrganizerOfResponse(MeetingParticipant participant) {
        Meeting meeting = participant.getMeeting();
        userAccountRepository.findByEmployeeId(meeting.getOrganizer().getId())
                .ifPresent(organizer -> notificationService.createNotification(
                        organizer,
                        "Meeting response",
                        participant.getEmployee().getFirstName() + " " + participant.getStatus().name().toLowerCase()
                                + " the invitation to \"" + meeting.getTitle() + "\".",
                        NotificationType.MEETING, "MEETING", meeting.getId()));
    }
}
