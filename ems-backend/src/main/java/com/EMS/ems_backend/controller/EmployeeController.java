package com.EMS.ems_backend.controller;

import com.EMS.ems_backend.dto.EmployeeDto;
import com.EMS.ems_backend.dto.MyProfileUpdateDto;
import com.EMS.ems_backend.dto.ManagerAssignmentDto;
import com.EMS.ems_backend.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@CrossOrigin("*")
@AllArgsConstructor
@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private EmployeeService employeeService;

    @GetMapping("/me")
    public ResponseEntity<EmployeeDto> getMyProfile() {
        return ResponseEntity.ok(employeeService.getMyProfile());
    }

    @PutMapping("/me")
    public ResponseEntity<EmployeeDto> updateMyProfile(
            @Valid @RequestBody MyProfileUpdateDto profile) {
        return ResponseEntity.ok(employeeService.updateMyProfile(profile));
    }

    //Build add employee REST API
    @PostMapping
    public ResponseEntity<EmployeeDto> createEmployee(@RequestBody EmployeeDto employeeDto){

        EmployeeDto savedEmployee = employeeService.createEmployee(employeeDto);
        return new ResponseEntity<>(savedEmployee, HttpStatus.CREATED);

    }
    //Build get employee REST API
    @GetMapping("{id}")
    public ResponseEntity<EmployeeDto>  getEmployeeById(@PathVariable("id") Long employeeId){
        EmployeeDto employeeDto = employeeService.getEmployeeById(employeeId);
        return ResponseEntity.ok(employeeDto);
    }
    //Build all employees get REST API
    @GetMapping
    public ResponseEntity<List<EmployeeDto>> getAllEmployees(){

        List<EmployeeDto> employees = employeeService.getAllEmployees();
        return ResponseEntity.ok(employees);

    }

    @GetMapping("/direct-reports")
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<List<EmployeeDto>> getDirectReports() {
        return ResponseEntity.ok(employeeService.getDirectReports());
    }

    @GetMapping("/managers")
    @PreAuthorize("hasAnyRole('HR', 'ADMIN')")
    public ResponseEntity<List<EmployeeDto>> getEligibleManagers() {
        return ResponseEntity.ok(employeeService.getEligibleManagers());
    }

    @PutMapping("{id}/manager")
    @PreAuthorize("hasAnyRole('HR', 'ADMIN')")
    public ResponseEntity<EmployeeDto> assignManager(@PathVariable("id") Long employeeId,
                                                      @Valid @RequestBody ManagerAssignmentDto assignment) {
        return ResponseEntity.ok(employeeService.assignManager(employeeId, assignment));
    }
    //Build Update Employee REST API
    @PutMapping("{id}")
    public ResponseEntity<EmployeeDto> updateEmployee(@PathVariable("id") Long employeeId, @RequestBody EmployeeDto updatedEmployee){
        EmployeeDto employeeDto = employeeService.updateEmployee(employeeId,updatedEmployee);
        return ResponseEntity.ok(employeeDto);
    }

    //Build Delete Employee REST API
    @DeleteMapping("{id}")
    public ResponseEntity<String> deleteEmployee(@PathVariable("id") Long employeeId){
        employeeService.deleteEmployee(employeeId);

        return ResponseEntity.ok("Employee Deleted Successfully!");
    }
}
