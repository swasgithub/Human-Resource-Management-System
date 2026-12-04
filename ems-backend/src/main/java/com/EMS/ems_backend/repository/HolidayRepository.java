package com.EMS.ems_backend.repository;

import com.EMS.ems_backend.entity.Holiday;
import com.EMS.ems_backend.entity.HolidayType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HolidayRepository extends JpaRepository<Holiday, Long> {

    Optional<Holiday> findByDate(LocalDate date);

    List<Holiday> findByDateBetweenOrderByDateAsc(LocalDate startDate, LocalDate endDate);

    List<Holiday> findByHolidayTypeOrderByDateAsc(HolidayType holidayType);

    List<Holiday> findByOptionalOrderByDateAsc(Boolean optional);

    boolean existsByDate(LocalDate date);

    boolean existsByDateAndIdNot(LocalDate date, Long id);
}
