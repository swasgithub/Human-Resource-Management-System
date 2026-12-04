package com.EMS.ems_backend.service;

import com.EMS.ems_backend.dto.MeetingParticipantDto;
import java.util.List;

public interface MeetingParticipantService {
    MeetingParticipantDto addParticipant(Long meetingId, Long employeeId, MeetingParticipantDto dto);
    List<MeetingParticipantDto> getParticipants(Long meetingId);
    void removeParticipant(Long meetingId, Long employeeId);
    MeetingParticipantDto updateParticipantStatus(Long meetingId, Long employeeId, MeetingParticipantDto dto);
    void ensureCurrentEmployeeIsParticipant(Long meetingId);
}
