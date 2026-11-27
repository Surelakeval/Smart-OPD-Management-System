package com.smartopd.controller;

import com.smartopd.dto.AppointmentDto;
import com.smartopd.entity.Appointment.AppointmentStatus;
import com.smartopd.service.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @PostMapping
    public ResponseEntity<AppointmentDto.Response> bookAppointment(@Valid @RequestBody AppointmentDto.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.bookAppointment(request));
    }

    @GetMapping
    public ResponseEntity<Page<AppointmentDto.Response>> getAppointments(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("appointmentDate", "tokenNumber"));
        return ResponseEntity.ok(appointmentService.getAppointments(date, doctorId, status, query, pageable));
    }

    @GetMapping("/today")
    public ResponseEntity<List<AppointmentDto.Response>> getTodayAppointments() {
        return ResponseEntity.ok(appointmentService.getTodayAppointments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentDto.Response> getAppointment(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getAppointment(id));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<AppointmentDto.Response>> getDoctorAppointments(@PathVariable Long doctorId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByDoctor(doctorId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AppointmentDto.Response> updateStatus(
            @PathVariable Long id, @Valid @RequestBody AppointmentDto.StatusRequest request) {
        return ResponseEntity.ok(appointmentService.updateStatus(id, request.getStatus()));
    }

    @PostMapping("/{id}/start-consultation")
    public ResponseEntity<AppointmentDto.Response> startConsultation(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.startConsultation(id));
    }
}
