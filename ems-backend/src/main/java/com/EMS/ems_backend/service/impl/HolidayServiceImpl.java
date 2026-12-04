package com.EMS.ems_backend.service.impl;

import com.EMS.ems_backend.dto.HolidayDto;
import com.EMS.ems_backend.entity.Holiday;
import com.EMS.ems_backend.entity.HolidayType;
import com.EMS.ems_backend.exception.ResourceNotFoundException;
import com.EMS.ems_backend.mapper.HolidayMapper;
import com.EMS.ems_backend.repository.HolidayRepository;
import com.EMS.ems_backend.service.HolidayService;
import lombok.AllArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.util.List;

@Service
@AllArgsConstructor
public class HolidayServiceImpl implements HolidayService {

    private final HolidayRepository holidayRepository;

    @Override
    public HolidayDto createHoliday(HolidayDto holidayDto) {
        ensureDateIsAvailable(holidayDto.getDate(), null);
        Holiday holiday = HolidayMapper.toEntity(holidayDto);
        holiday.setId(null);
        return HolidayMapper.toDto(holidayRepository.save(holiday));
    }

    @Override
    public List<HolidayDto> getAllHolidays() {
        return holidayRepository.findAll(Sort.by(Sort.Direction.ASC, "date"))
                .stream().map(HolidayMapper::toDto).toList();
    }

    @Override
    public HolidayDto getHolidayById(Long holidayId) {
        return HolidayMapper.toDto(findHolidayOrThrow(holidayId));
    }

    @Override
    public HolidayDto updateHoliday(Long holidayId, HolidayDto holidayDto) {
        Holiday holiday = findHolidayOrThrow(holidayId);
        ensureDateIsAvailable(holidayDto.getDate(), holidayId);
        holiday.setName(holidayDto.getName());
        holiday.setDate(holidayDto.getDate());
        holiday.setDescription(holidayDto.getDescription());
        holiday.setHolidayType(holidayDto.getHolidayType());
        holiday.setOptional(holidayDto.getOptional());
        return HolidayMapper.toDto(holidayRepository.save(holiday));
    }

    @Override
    public void deleteHoliday(Long holidayId) {
        holidayRepository.delete(findHolidayOrThrow(holidayId));
    }

    @Override
    public List<HolidayDto> getHolidaysBetweenDates(LocalDate startDate, LocalDate endDate) {
        validateDateRange(startDate, endDate);
        return holidayRepository.findByDateBetweenOrderByDateAsc(startDate, endDate)
                .stream().map(HolidayMapper::toDto).toList();
    }

    @Override
    public List<HolidayDto> getHolidaysByYear(int year) {
        try {
            return getHolidaysBetweenDates(LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31));
        } catch (DateTimeException exception) {
            throw new IllegalArgumentException("Year must be between 1 and 999999999");
        }
    }

    @Override
    public List<HolidayDto> getOptionalHolidays() {
        return holidayRepository.findByOptionalOrderByDateAsc(true)
                .stream().map(HolidayMapper::toDto).toList();
    }

    @Override
    public List<HolidayDto> getHolidaysByType(HolidayType holidayType) {
        return holidayRepository.findByHolidayTypeOrderByDateAsc(holidayType)
                .stream().map(HolidayMapper::toDto).toList();
    }

    private Holiday findHolidayOrThrow(Long holidayId) {
        return holidayRepository.findById(holidayId).orElseThrow(() ->
                new ResourceNotFoundException("Holiday does not exist with the given id: " + holidayId));
    }

    private void ensureDateIsAvailable(LocalDate date, Long currentHolidayId) {
        if (date == null) {
            throw new IllegalArgumentException("Holiday date cannot be null");
        }
        boolean duplicate = currentHolidayId == null
                ? holidayRepository.existsByDate(date)
                : holidayRepository.existsByDateAndIdNot(date, currentHolidayId);
        if (duplicate) {
            throw new IllegalStateException("A holiday already exists on " + date);
        }
    }

    private void validateDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException("Start date and end date are required");
        }
        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException("Start date cannot be after end date");
        }
    }
}
