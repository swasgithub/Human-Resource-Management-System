package com.EMS.ems_backend.dto;

import com.EMS.ems_backend.entity.ParticipantStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class MeetingParticipantDto {
    private Long id;
    private Long meetingId;
    private Long employeeId;
    private String employeeFirstName;
    private String employeeLastName;

    @NotNull(message = "Participant status cannot be null")
    private ParticipantStatus status;
}
