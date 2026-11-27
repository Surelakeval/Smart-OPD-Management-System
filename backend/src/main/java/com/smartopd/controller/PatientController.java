package com.smartopd.controller;

import com.smartopd.dto.PatientDto;
import com.smartopd.dto.AppointmentDto;
import com.smartopd.dto.ConsultationDto;
import com.smartopd.service.AppointmentService;
import com.smartopd.service.ConsultationService;
import com.smartopd.service.PatientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientService patientService;
    private final AppointmentService appointmentService;
    private final ConsultationService consultationService;

    @PostMapping
    public ResponseEntity<PatientDto.Response> createPatient(@Valid @RequestBody PatientDto.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientService.createPatient(request));
    }

    @GetMapping
    public ResponseEntity<Page<PatientDto.Response>> getAllPatients(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sort) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sort).descending());
        return ResponseEntity.ok(patientService.getAllPatients(pageable));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<PatientDto.Response>> searchPatients(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(patientService.searchPatients(query, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientDto.Response> getPatient(@PathVariable Long id) {
        return ResponseEntity.ok(patientService.getPatient(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientDto.Response> updatePatient(
            @PathVariable Long id, @Valid @RequestBody PatientDto.Request request) {
        return ResponseEntity.ok(patientService.updatePatient(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePatient(@PathVariable Long id) {
        patientService.deletePatient(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/appointments")
    public ResponseEntity<List<AppointmentDto.Response>> getPatientAppointments(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByPatient(id));
    }

    @GetMapping("/{id}/consultations")
    public ResponseEntity<List<ConsultationDto.Response>> getPatientConsultations(@PathVariable Long id) {
        return ResponseEntity.ok(consultationService.getConsultationsByPatient(id));
    }
}
