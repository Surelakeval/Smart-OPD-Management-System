package com.smartopd.controller;

import com.smartopd.dto.ConsultationDto;
import com.smartopd.service.ConsultationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/consultations")
@RequiredArgsConstructor
public class ConsultationController {

    private final ConsultationService consultationService;

    @PostMapping
    public ResponseEntity<ConsultationDto.Response> createConsultation(@Valid @RequestBody ConsultationDto.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(consultationService.createConsultation(request));
    }

    @GetMapping
    public ResponseEntity<List<ConsultationDto.Response>> getAllConsultations() {
        return ResponseEntity.ok(consultationService.getAllConsultations());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ConsultationDto.Response> getConsultation(@PathVariable Long id) {
        return ResponseEntity.ok(consultationService.getConsultation(id));
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<ConsultationDto.Response> getByAppointment(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(consultationService.getConsultationByAppointment(appointmentId));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<ConsultationDto.Response>> getByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(consultationService.getConsultationsByPatient(patientId));
    }
}
