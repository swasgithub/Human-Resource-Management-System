package com.EMS.ems_backend.service;

import com.EMS.ems_backend.dto.EmployeeDto;
import com.EMS.ems_backend.dto.MeetingDto;
import com.EMS.ems_backend.entity.MeetingStatus;
import java.time.LocalDate;
import java.util.List;

public interface MeetingService {
    MeetingDto createMeeting(MeetingDto dto);
    List<MeetingDto> getAllMeetings();
    MeetingDto getMeetingById(Long id);
    MeetingDto updateMeeting(Long id, MeetingDto dto);
    void deleteMeeting(Long id);
    List<MeetingDto> getMeetingsBetweenDates(LocalDate startDate, LocalDate endDate);
    List<MeetingDto> getMeetingsByDate(LocalDate date);
    List<MeetingDto> getMeetingsByOrganizer(Long employeeId);
    List<MeetingDto> getMeetingsByStatus(MeetingStatus status);
    MeetingDto completeMeeting(Long id);
    MeetingDto cancelMeeting(Long id);
    List<MeetingDto> getParticipantMeetings(Long employeeId);
    List<MeetingDto> getMyMeetings();

    
    List<EmployeeDto> getInvitableEmployees();
}
