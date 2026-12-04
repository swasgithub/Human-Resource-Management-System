package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.MeetingDto;
import com.EMS.ems_backend.dto.MeetingParticipantDto;
import com.EMS.ems_backend.entity.*;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.mapper.MeetingMapper;
import com.EMS.ems_backend.repository.*;
import com.EMS.ems_backend.service.MeetingService;
import com.EMS.ems_backend.service.MeetingParticipantService;
import com.EMS.ems_backend.service.CurrentUserService;
import com.EMS.ems_backend.service.NotificationService;

import lombok.AllArgsConstructor;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@AllArgsConstructor
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepository meetingRepository;
    private final MeetingParticipantRepository participantRepository;
    private final EmployeeRepository employeeRepository;
    private final UserAccountRepository userAccountRepository;
    private final CurrentUserService currentUserService;
    private final MeetingParticipantService participantService;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public MeetingDto createMeeting(MeetingDto dto) {
        UserAccount organizer = currentUserService.getCurrentUser();
        Employee organizerEmployee = organizer.getEmployee();

        validateTimes(dto);
        checkConflict(organizerEmployee.getId(), dto, 0L);

        // Build the meeting entity — organizer from JWT, status forced SCHEDULED
        Meeting meeting = MeetingMapper.toEntity(dto);
        meeting.setId(null);
        meeting.setOrganizer(organizerEmployee);
        meeting.setStatus(MeetingStatus.SCHEDULED);

        Meeting saved = meetingRepository.save(meeting);

        // Auto-add the organizer as ACCEPTED participant
        addParticipantInternal(saved, organizerEmployee, ParticipantStatus.ACCEPTED);

        // Invite the requested participants
        if (dto.getParticipantIds() != null && !dto.getParticipantIds().isEmpty()) {
            validateAndInviteParticipants(saved, organizerEmployee, organizer.getRole(), dto.getParticipantIds());
        }

        // Re-fetch to get the populated participants list for participantCount
        return MeetingMapper.toDto(meetingRepository.findById(saved.getId()).orElse(saved));
    }


    @Override
    public List<MeetingDto> getAllMeetings() {
        return meetingRepository
                .findAll(Sort.by("meetingDate").ascending().and(Sort.by("startTime").ascending()))
                .stream()
                .map(MeetingMapper::toDto)
                .toList();
    }

    @Override
    public MeetingDto getMeetingById(Long id) {
        return MeetingMapper.toDto(findMeeting(id));
    }

    @Override
    public List<MeetingDto> getMeetingsBetweenDates(LocalDate start, LocalDate end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("Start date and end date are required");
        }
        if (start.isAfter(end)) {
            throw new IllegalArgumentException("Start date cannot be after end date");
        }
        return meetingRepository
                .findByMeetingDateBetweenOrderByMeetingDateAscStartTimeAsc(start, end)
                .stream()
                .map(MeetingMapper::toDto)
                .toList();
    }

    @Override
    public List<MeetingDto> getMeetingsByDate(LocalDate date) {
        return meetingRepository.findByMeetingDateOrderByStartTimeAsc(date)
                .stream()
                .map(MeetingMapper::toDto)
                .toList();
    }

    @Override
    public List<MeetingDto> getMeetingsByOrganizer(Long employeeId) {
        findEmployee(employeeId);
        return meetingRepository.findByOrganizerIdOrderByMeetingDateAscStartTimeAsc(employeeId)
                .stream()
                .map(MeetingMapper::toDto)
                .toList();
    }

    @Override
    public List<MeetingDto> getMeetingsByStatus(MeetingStatus status) {
        return meetingRepository.findByStatusOrderByMeetingDateAscStartTimeAsc(status)
                .stream()
                .map(MeetingMapper::toDto)
                .toList();
    }

    @Override
    public List<MeetingDto> getParticipantMeetings(Long employeeId) {
        findEmployee(employeeId);
        return participantRepository.findByEmployeeId(employeeId)
                .stream()
                .map(p -> MeetingMapper.toDto(p.getMeeting()))
                .sorted(Comparator.comparing(MeetingDto::getMeetingDate).thenComparing(MeetingDto::getStartTime))
                .toList();
    }

    @Override
    public List<MeetingDto> getMyMeetings() {
        return getParticipantMeetings(currentUserService.getCurrentUser().getEmployee().getId());
    }

   
    @Override
    public List<com.EMS.ems_backend.dto.EmployeeDto> getInvitableEmployees() {
        UserAccount caller = currentUserService.getCurrentUser();
        UserRole role = caller.getRole();
        long callerEmployeeId = caller.getEmployee().getId();

        if (role == UserRole.MANAGER) {
            return employeeRepository.findByManagerId(callerEmployeeId)
                    .stream()
                    .map(com.EMS.ems_backend.mapper.EmployeeMapper::tomapEmployeeDto)
                    .toList();
        } else {
            // HR (and ADMIN as fallback) — all employees except themselves
            return employeeRepository.findAll()
                    .stream()
                    .filter(e -> e.getId() != callerEmployeeId)
                    .map(com.EMS.ems_backend.mapper.EmployeeMapper::tomapEmployeeDto)
                    .toList();
        }
    }

   
    @Override
    @Transactional
    public MeetingDto updateMeeting(Long id, MeetingDto dto) {
        Meeting meeting = findMeeting(id);

        // Organizer stays as-is on updates (resolved from entity, not request)
        Employee organizer = meeting.getOrganizer();

        validateTimes(dto);
        checkConflict(organizer.getId(), dto, id);

        meeting.setTitle(dto.getTitle());
        meeting.setDescription(dto.getDescription());
        meeting.setMeetingDate(dto.getMeetingDate());
        meeting.setStartTime(dto.getStartTime());
        meeting.setEndTime(dto.getEndTime());
        meeting.setLocation(dto.getLocation());
        meeting.setMeetingType(dto.getMeetingType());

        return MeetingMapper.toDto(meetingRepository.save(meeting));
    }

    @Override
    public void deleteMeeting(Long id) {
        meetingRepository.delete(findMeeting(id));
    }

    @Override
    public MeetingDto completeMeeting(Long id) {
        return transition(id, MeetingStatus.COMPLETED);
    }

    @Override
    public MeetingDto cancelMeeting(Long id) {
        return transition(id, MeetingStatus.CANCELLED);
    }

 
    private void validateAndInviteParticipants(
            Meeting meeting, Employee organizer, UserRole role, List<Long> participantIds) {

        Set<Long> directReportIds = null;
        if (role == UserRole.MANAGER) {
            directReportIds = new HashSet<>();
            for (Employee report : employeeRepository.findByManagerId(organizer.getId())) {
                directReportIds.add(report.getId());
            }
        }

        for (Long empId : participantIds) {
            // Skip the organizer — already added as ACCEPTED
            if (empId == organizer.getId()) continue;

            // Skip if already a participant
            if (participantRepository.existsByMeetingIdAndEmployeeId(meeting.getId(), empId)) continue;

            Employee invitee = findEmployee(empId);

            // Role-based restriction
            if (role == UserRole.MANAGER && !directReportIds.contains(empId)) {
                throw new org.springframework.security.access.AccessDeniedException(
                        "Managers may only invite their direct reports. Employee #"
                                + empId + " is not your direct report.");
            }

            addParticipantInternal(meeting, invitee, ParticipantStatus.INVITED);
            notifyInvitee(meeting, invitee);
        }
    }

    /** Saves a MeetingParticipant directly without going through the service layer. */
    private void addParticipantInternal(Meeting meeting, Employee employee, ParticipantStatus status) {
        MeetingParticipant p = new MeetingParticipant();
        p.setMeeting(meeting);
        p.setEmployee(employee);
        p.setStatus(status);
        participantRepository.save(p);
    }

    private void notifyInvitee(Meeting meeting, Employee employee) {
        userAccountRepository.findByEmployeeId(employee.getId())
                .ifPresent(account -> notificationService.createNotification(
                        account,
                        "Meeting invitation",
                        "You were invited to \"" + meeting.getTitle() + "\" on "
                                + meeting.getMeetingDate() + " at " + meeting.getStartTime() + ".",
                        NotificationType.MEETING,
                        "MEETING",
                        meeting.getId()));
    }

    private MeetingDto transition(Long id, MeetingStatus target) {
        Meeting meeting = findMeeting(id);
        if (meeting.getStatus() != MeetingStatus.SCHEDULED) {
            throw new IllegalStateException(
                    "Only SCHEDULED meetings can be " + target.name().toLowerCase());
        }
        meeting.setStatus(target);
        return MeetingMapper.toDto(meetingRepository.save(meeting));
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

    private void validateTimes(MeetingDto dto) {
        if (!dto.getStartTime().isBefore(dto.getEndTime())) {
            throw new IllegalArgumentException("Start time must be before end time");
        }
    }

    private void checkConflict(long organizerId, MeetingDto dto, Long excludeId) {
        if (!meetingRepository.findOrganizerConflicts(
                organizerId, dto.getMeetingDate(), dto.getStartTime(), dto.getEndTime(), excludeId
        ).isEmpty()) {
            throw new IllegalStateException(
                    "Organizer already has a scheduled meeting that overlaps this time");
        }
    }
}
