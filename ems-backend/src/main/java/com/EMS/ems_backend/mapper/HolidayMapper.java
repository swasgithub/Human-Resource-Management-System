package com.EMS.ems_backend.mapper;

import com.EMS.ems_backend.dto.HolidayDto;
import com.EMS.ems_backend.entity.Holiday;

public class HolidayMapper {

    private HolidayMapper() {
    }

    public static HolidayDto toDto(Holiday holiday) {
        return new HolidayDto(
                holiday.getId(),
                holiday.getName(),
                holiday.getDate(),
                holiday.getDescription(),
                holiday.getHolidayType(),
                holiday.getOptional()
        );
    }

    public static Holiday toEntity(HolidayDto dto) {
        return new Holiday(
                dto.getId(),
                dto.getName(),
                dto.getDate(),
                dto.getDescription(),
                dto.getHolidayType(),
                dto.getOptional()
        );
    }
}
