package com.EMS.ems_backend.controller;
import com.EMS.ems_backend.service.DashboardService; 
import lombok.*; 
import org.springframework.http.ResponseEntity; 
import org.springframework.web.bind.annotation.*;
@RestController 
@RequestMapping("/api/dashboard") 
@AllArgsConstructor 
public class DashboardController {
    private final DashboardService dashboard;
    @GetMapping 
    public ResponseEntity<Object> dashboard(){
        return ResponseEntity.ok(dashboard.getDashboard());
    }
    
}
