package com.EMS.ems_backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
    name = "meetings",
    indexes = @Index(
        name = "idx_meetings_date",
        columnList = "meeting_date"
    )
)
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(name = "meeting_date", nullable = false)
    private LocalDate meetingDate;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "meeting_type", nullable = false)
    private MeetingType meetingType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MeetingStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organizer_id", nullable = false)
    private Employee organizer;

    @OneToMany(
        mappedBy = "meeting",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<MeetingParticipant> participants = new ArrayList<>();

    public Meeting(
            Long id,
            String title,
            String description,
            LocalDate meetingDate,
            LocalTime startTime,
            LocalTime endTime,
            String location,
            MeetingType meetingType,
            MeetingStatus status,
            Employee organizer
    ) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.meetingDate = meetingDate;
        this.startTime = startTime;
        this.endTime = endTime;
        this.location = location;
        this.meetingType = meetingType;
        this.status = status;
        this.organizer = organizer;
    }
}