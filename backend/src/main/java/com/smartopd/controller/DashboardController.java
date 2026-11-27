package com.smartopd.controller;

import com.smartopd.dto.DashboardDto;
import com.smartopd.dto.QueueItemDto;
import com.smartopd.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardDto> getStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/dashboard/appointments")
    public ResponseEntity<?> getDashboardAppointments() {
        return ResponseEntity.ok(dashboardService.getStats().getRecentAppointments());
    }

    @GetMapping("/dashboard/recent-patients")
    public ResponseEntity<?> getDashboardRecentPatients() {
        return ResponseEntity.ok(dashboardService.getStats().getRecentPatients());
    }

    @GetMapping("/dashboard/appointment-status")
    public ResponseEntity<?> getDashboardAppointmentStatus() {
        return ResponseEntity.ok(dashboardService.getStats().getAppointmentStatusCounts());
    }

    @GetMapping("/dashboard/doctor-wise")
    public ResponseEntity<?> getDashboardDoctorWise() {
        return ResponseEntity.ok(dashboardService.getStats().getDoctorWiseStats());
    }

    @GetMapping("/queue/doctor/{doctorId}/today")
    public ResponseEntity<List<QueueItemDto>> getDoctorQueue(@PathVariable Long doctorId) {
        return ResponseEntity.ok(dashboardService.getDoctorQueue(doctorId));
    }

    @GetMapping("/queue/now-serving")
    public ResponseEntity<List<QueueItemDto>> getNowServing() {
        return ResponseEntity.ok(dashboardService.getNowServing());
    }
}
