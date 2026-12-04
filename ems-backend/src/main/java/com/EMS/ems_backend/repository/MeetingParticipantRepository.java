package com.EMS.ems_backend.repository;

import com.EMS.ems_backend.entity.MeetingParticipant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface MeetingParticipantRepository extends JpaRepository<MeetingParticipant, Long> {
    List<MeetingParticipant> findByMeetingId(Long meetingId);
    List<MeetingParticipant> findByEmployeeId(Long employeeId);
    Optional<MeetingParticipant> findByMeetingIdAndEmployeeId(Long meetingId, Long employeeId);
    boolean existsByMeetingIdAndEmployeeId(Long meetingId, Long employeeId);
}
