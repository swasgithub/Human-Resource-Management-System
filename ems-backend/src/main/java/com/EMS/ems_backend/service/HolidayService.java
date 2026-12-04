package com.EMS.ems_backend.service;

import com.EMS.ems_backend.dto.HolidayDto;
import com.EMS.ems_backend.entity.HolidayType;

import java.time.LocalDate;
import java.util.List;

public interface HolidayService {
    HolidayDto createHoliday(HolidayDto holidayDto);
    List<HolidayDto> getAllHolidays();
    HolidayDto getHolidayById(Long holidayId);
    HolidayDto updateHoliday(Long holidayId, HolidayDto holidayDto);
    void deleteHoliday(Long holidayId);
    List<HolidayDto> getHolidaysBetweenDates(LocalDate startDate, LocalDate endDate);
    List<HolidayDto> getHolidaysByYear(int year);
    List<HolidayDto> getOptionalHolidays();
    List<HolidayDto> getHolidaysByType(HolidayType holidayType);
}
