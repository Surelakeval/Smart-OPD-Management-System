package com.smartopd.dto;

import com.smartopd.entity.Appointment.AppointmentStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class AppointmentDto {

    public static class Request {
        @NotNull(message = "Patient ID is required")
        private Long patientId;

        @NotNull(message = "Doctor ID is required")
        private Long doctorId;

        @NotNull(message = "Appointment date is required")
        private LocalDate appointmentDate;

        private LocalTime appointmentTime;

        @Size(max = 500, message = "Reason too long")
        private String reason;

        private Boolean walkIn = false;

        public Request() {}
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }
        public Long getDoctorId() { return doctorId; }
        public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
        public LocalDate getAppointmentDate() { return appointmentDate; }
        public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }
        public LocalTime getAppointmentTime() { return appointmentTime; }
        public void setAppointmentTime(LocalTime appointmentTime) { this.appointmentTime = appointmentTime; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
        public Boolean getWalkIn() { return walkIn; }
        public void setWalkIn(Boolean walkIn) { this.walkIn = walkIn; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Request r = new Request();
            public Builder patientId(Long v) { r.patientId = v; return this; }
            public Builder doctorId(Long v) { r.doctorId = v; return this; }
            public Builder appointmentDate(LocalDate v) { r.appointmentDate = v; return this; }
            public Builder appointmentTime(LocalTime v) { r.appointmentTime = v; return this; }
            public Builder reason(String v) { r.reason = v; return this; }
            public Builder walkIn(Boolean v) { r.walkIn = v; return this; }
            public Request build() { return r; }
        }
    }

    public static class Response {
        private Long id;
        private String appointmentCode;
        private PatientDto.Response patient;
        private DoctorDto.Response doctor;
        private LocalDate appointmentDate;
        private LocalTime appointmentTime;
        private Integer tokenNumber;
        private String reason;
        private AppointmentStatus status;
        private Boolean walkIn;
        private LocalDateTime createdAt;

        public Response() {}
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getAppointmentCode() { return appointmentCode; }
        public void setAppointmentCode(String appointmentCode) { this.appointmentCode = appointmentCode; }
        public PatientDto.Response getPatient() { return patient; }
        public void setPatient(PatientDto.Response patient) { this.patient = patient; }
        public DoctorDto.Response getDoctor() { return doctor; }
        public void setDoctor(DoctorDto.Response doctor) { this.doctor = doctor; }
        public LocalDate getAppointmentDate() { return appointmentDate; }
        public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }
        public LocalTime getAppointmentTime() { return appointmentTime; }
        public void setAppointmentTime(LocalTime appointmentTime) { this.appointmentTime = appointmentTime; }
        public Integer getTokenNumber() { return tokenNumber; }
        public void setTokenNumber(Integer tokenNumber) { this.tokenNumber = tokenNumber; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
        public AppointmentStatus getStatus() { return status; }
        public void setStatus(AppointmentStatus status) { this.status = status; }
        public Boolean getWalkIn() { return walkIn; }
        public void setWalkIn(Boolean walkIn) { this.walkIn = walkIn; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Response r = new Response();
            public Builder id(Long v) { r.id = v; return this; }
            public Builder appointmentCode(String v) { r.appointmentCode = v; return this; }
            public Builder patient(PatientDto.Response v) { r.patient = v; return this; }
            public Builder doctor(DoctorDto.Response v) { r.doctor = v; return this; }
            public Builder appointmentDate(LocalDate v) { r.appointmentDate = v; return this; }
            public Builder appointmentTime(LocalTime v) { r.appointmentTime = v; return this; }
            public Builder tokenNumber(Integer v) { r.tokenNumber = v; return this; }
            public Builder reason(String v) { r.reason = v; return this; }
            public Builder status(AppointmentStatus v) { r.status = v; return this; }
            public Builder walkIn(Boolean v) { r.walkIn = v; return this; }
            public Builder createdAt(LocalDateTime v) { r.createdAt = v; return this; }
            public Response build() { return r; }
        }
    }

    public static class StatusRequest {
        @NotNull(message = "Status is required")
        private AppointmentStatus status;

        public StatusRequest() {}
        public AppointmentStatus getStatus() { return status; }
        public void setStatus(AppointmentStatus status) { this.status = status; }
    }
}
