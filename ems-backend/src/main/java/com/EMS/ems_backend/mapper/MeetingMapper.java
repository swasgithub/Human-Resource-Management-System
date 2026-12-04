package com.EMS.ems_backend.mapper;

import com.EMS.ems_backend.dto.MeetingDto;
import com.EMS.ems_backend.entity.Meeting;

public class MeetingMapper {
    private MeetingMapper() { }

   
    public static MeetingDto toDto(Meeting meeting) {
        MeetingDto dto = new MeetingDto();
        dto.setId(meeting.getId());
        dto.setTitle(meeting.getTitle());
        dto.setDescription(meeting.getDescription());
        dto.setMeetingDate(meeting.getMeetingDate());
        dto.setStartTime(meeting.getStartTime());
        dto.setEndTime(meeting.getEndTime());
        dto.setLocation(meeting.getLocation());
        dto.setMeetingType(meeting.getMeetingType());
        dto.setStatus(meeting.getStatus());
        dto.setOrganizerId(meeting.getOrganizer().getId());
        dto.setOrganizerFirstName(meeting.getOrganizer().getFirstName());
        dto.setOrganizerLastName(meeting.getOrganizer().getLastName());
        
        dto.setParticipantCount(meeting.getParticipants() != null ? meeting.getParticipants().size() : 0);
        return dto;
    }

    
    public static Meeting toEntity(MeetingDto dto) {
        return new Meeting(
                dto.getId(),
                dto.getTitle(),
                dto.getDescription(),
                dto.getMeetingDate(),
                dto.getStartTime(),
                dto.getEndTime(),
                dto.getLocation(),
                dto.getMeetingType(),
                dto.getStatus(),
                null   
        );
    }
}
