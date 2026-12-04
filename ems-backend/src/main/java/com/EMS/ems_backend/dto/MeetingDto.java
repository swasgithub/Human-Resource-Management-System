package com.EMS.ems_backend.dto;

import com.EMS.ems_backend.entity.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class MeetingDto {
    private Long id;

    @NotBlank(message = "Meeting title cannot be blank")
    private String title;

    private String description;

    @NotNull(message = "Meeting date cannot be null")
    private LocalDate meetingDate;

    @NotNull(message = "Start time cannot be null")
    private LocalTime startTime;

    @NotNull(message = "End time cannot be null")
    private LocalTime endTime;

    private String location;

    @NotNull(message = "Meeting type cannot be null")
    private MeetingType meetingType;

    
    private MeetingStatus status;

    private Long organizerId;

    private String organizerFirstName;
    private String organizerLastName;

    private List<Long> participantIds;

    private Integer participantCount;
}
