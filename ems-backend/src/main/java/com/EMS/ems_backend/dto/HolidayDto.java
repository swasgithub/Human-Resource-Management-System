package com.EMS.ems_backend.dto;

import com.EMS.ems_backend.entity.HolidayType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class HolidayDto {

    private Long id;

    @NotBlank(message = "Holiday name cannot be blank")
    private String name;

    @NotNull(message = "Holiday date cannot be null")
    private LocalDate date;

    private String description;

    @NotNull(message = "Holiday type cannot be null")
    private HolidayType holidayType;

    @NotNull(message = "Optional flag cannot be null")
    private Boolean optional;
}
