package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.HolidayDto;
import com.EMS.ems_backend.entity.HolidayType;
import com.EMS.ems_backend.service.HolidayService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.time.LocalDate;
import java.util.List;

@CrossOrigin("*")
@RestController
@RequestMapping("/api/holidays")
@AllArgsConstructor
public class HolidayController {

    private final HolidayService holidayService;

    @PostMapping
    public ResponseEntity<HolidayDto> createHoliday(@Valid @RequestBody HolidayDto holidayDto) {
        return new ResponseEntity<>(holidayService.createHoliday(holidayDto), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<HolidayDto>> getAllHolidays() {
        return ResponseEntity.ok(holidayService.getAllHolidays());
    }

    @GetMapping("/range")
    public ResponseEntity<List<HolidayDto>> getHolidaysBetweenDates(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(holidayService.getHolidaysBetweenDates(startDate, endDate));
    }

    @GetMapping("/year/{year}")
    public ResponseEntity<List<HolidayDto>> getHolidaysByYear(@PathVariable int year) {
        return ResponseEntity.ok(holidayService.getHolidaysByYear(year));
    }

    @GetMapping("/optional")
    public ResponseEntity<List<HolidayDto>> getOptionalHolidays() {
        return ResponseEntity.ok(holidayService.getOptionalHolidays());
    }

    @GetMapping("/type/{holidayType}")
    public ResponseEntity<List<HolidayDto>> getHolidaysByType(@PathVariable HolidayType holidayType) {
        return ResponseEntity.ok(holidayService.getHolidaysByType(holidayType));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HolidayDto> getHolidayById(@PathVariable Long id) {
        return ResponseEntity.ok(holidayService.getHolidayById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HolidayDto> updateHoliday(@PathVariable Long id, @Valid @RequestBody HolidayDto holidayDto) {
        return ResponseEntity.ok(holidayService.updateHoliday(id, holidayDto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteHoliday(@PathVariable Long id) {
        holidayService.deleteHoliday(id);
        return ResponseEntity.ok("Holiday deleted successfully!");
    }
}
