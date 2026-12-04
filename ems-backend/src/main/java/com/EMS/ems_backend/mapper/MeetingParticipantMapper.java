package com.EMS.ems_backend.mapper;

import com.EMS.ems_backend.dto.MeetingParticipantDto;
import com.EMS.ems_backend.entity.MeetingParticipant;

public class MeetingParticipantMapper {
    private MeetingParticipantMapper() { }

    //Converts entity - DTO, including employee name for display. 
    public static MeetingParticipantDto toDto(MeetingParticipant participant) {
        MeetingParticipantDto dto = new MeetingParticipantDto();
        dto.setId(participant.getId());
        dto.setMeetingId(participant.getMeeting().getId());
        dto.setEmployeeId(participant.getEmployee().getId());
        dto.setEmployeeFirstName(participant.getEmployee().getFirstName());
        dto.setEmployeeLastName(participant.getEmployee().getLastName());
        dto.setStatus(participant.getStatus());
        return dto;
    }

    //Converts DTO - entity (id and status only; meeting/employee set by service). 
    public static MeetingParticipant toEntity(MeetingParticipantDto dto) {
        MeetingParticipant participant = new MeetingParticipant();
        participant.setId(dto.getId());
        participant.setStatus(dto.getStatus());
        return participant;
    }
}
