package com.smartopd.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ConsultationDto {

    public static class Request {
        @NotNull(message = "Appointment ID is required")
        private Long appointmentId;

        @Pattern(regexp = "^\\d{2,3}/\\d{2,3}$", message = "Blood pressure format must be like 120/80")
        private String bloodPressure;

        @DecimalMin(value = "30.0", message = "Temperature must be at least 30°C")
        @DecimalMax(value = "45.0", message = "Temperature must not exceed 45°C")
        private BigDecimal temperature;

        @Min(value = 30, message = "Pulse rate must be at least 30")
        @Max(value = 220, message = "Pulse rate must not exceed 220")
        private Integer pulseRate;

        @DecimalMin(value = "1.0", message = "Weight must be at least 1 kg")
        @DecimalMax(value = "300.0", message = "Weight must not exceed 300 kg")
        private BigDecimal weight;

        @NotBlank(message = "Symptoms are required")
        private String symptoms;

        private String examinationNotes;
        private String diagnosis;
        private String prescription;
        private String doctorNotes;

        @FutureOrPresent(message = "Follow-up date must be today or later")
        private LocalDate followUpDate;

        public Request() {}
        public Long getAppointmentId() { return appointmentId; }
        public void setAppointmentId(Long appointmentId) { this.appointmentId = appointmentId; }
        public String getBloodPressure() { return bloodPressure; }
        public void setBloodPressure(String bloodPressure) { this.bloodPressure = bloodPressure; }
        public BigDecimal getTemperature() { return temperature; }
        public void setTemperature(BigDecimal temperature) { this.temperature = temperature; }
        public Integer getPulseRate() { return pulseRate; }
        public void setPulseRate(Integer pulseRate) { this.pulseRate = pulseRate; }
        public BigDecimal getWeight() { return weight; }
        public void setWeight(BigDecimal weight) { this.weight = weight; }
        public String getSymptoms() { return symptoms; }
        public void setSymptoms(String symptoms) { this.symptoms = symptoms; }
        public String getExaminationNotes() { return examinationNotes; }
        public void setExaminationNotes(String examinationNotes) { this.examinationNotes = examinationNotes; }
        public String getDiagnosis() { return diagnosis; }
        public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }
        public String getPrescription() { return prescription; }
        public void setPrescription(String prescription) { this.prescription = prescription; }
        public String getDoctorNotes() { return doctorNotes; }
        public void setDoctorNotes(String doctorNotes) { this.doctorNotes = doctorNotes; }
        public LocalDate getFollowUpDate() { return followUpDate; }
        public void setFollowUpDate(LocalDate followUpDate) { this.followUpDate = followUpDate; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Request r = new Request();
            public Builder appointmentId(Long v) { r.appointmentId = v; return this; }
            public Builder bloodPressure(String v) { r.bloodPressure = v; return this; }
            public Builder temperature(BigDecimal v) { r.temperature = v; return this; }
            public Builder pulseRate(Integer v) { r.pulseRate = v; return this; }
            public Builder weight(BigDecimal v) { r.weight = v; return this; }
            public Builder symptoms(String v) { r.symptoms = v; return this; }
            public Builder examinationNotes(String v) { r.examinationNotes = v; return this; }
            public Builder diagnosis(String v) { r.diagnosis = v; return this; }
            public Builder prescription(String v) { r.prescription = v; return this; }
            public Builder doctorNotes(String v) { r.doctorNotes = v; return this; }
            public Builder followUpDate(LocalDate v) { r.followUpDate = v; return this; }
            public Request build() { return r; }
        }
    }

    public static class Response {
        private Long id;
        private String consultationCode;
        private AppointmentDto.Response appointment;
        private String bloodPressure;
        private BigDecimal temperature;
        private Integer pulseRate;
        private BigDecimal weight;
        private String symptoms;
        private String examinationNotes;
        private String diagnosis;
        private String prescription;
        private String doctorNotes;

        @FutureOrPresent(message = "Follow-up date must be today or later")
        private LocalDate followUpDate;
        private LocalDateTime createdAt;

        public Response() {}
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getConsultationCode() { return consultationCode; }
        public void setConsultationCode(String consultationCode) { this.consultationCode = consultationCode; }
        public AppointmentDto.Response getAppointment() { return appointment; }
        public void setAppointment(AppointmentDto.Response appointment) { this.appointment = appointment; }
        public String getBloodPressure() { return bloodPressure; }
        public void setBloodPressure(String bloodPressure) { this.bloodPressure = bloodPressure; }
        public BigDecimal getTemperature() { return temperature; }
        public void setTemperature(BigDecimal temperature) { this.temperature = temperature; }
        public Integer getPulseRate() { return pulseRate; }
        public void setPulseRate(Integer pulseRate) { this.pulseRate = pulseRate; }
        public BigDecimal getWeight() { return weight; }
        public void setWeight(BigDecimal weight) { this.weight = weight; }
        public String getSymptoms() { return symptoms; }
        public void setSymptoms(String symptoms) { this.symptoms = symptoms; }
        public String getExaminationNotes() { return examinationNotes; }
        public void setExaminationNotes(String examinationNotes) { this.examinationNotes = examinationNotes; }
        public String getDiagnosis() { return diagnosis; }
        public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }
        public String getPrescription() { return prescription; }
        public void setPrescription(String prescription) { this.prescription = prescription; }
        public String getDoctorNotes() { return doctorNotes; }
        public void setDoctorNotes(String doctorNotes) { this.doctorNotes = doctorNotes; }
        public LocalDate getFollowUpDate() { return followUpDate; }
        public void setFollowUpDate(LocalDate followUpDate) { this.followUpDate = followUpDate; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Response r = new Response();
            public Builder id(Long v) { r.id = v; return this; }
            public Builder consultationCode(String v) { r.consultationCode = v; return this; }
            public Builder appointment(AppointmentDto.Response v) { r.appointment = v; return this; }
            public Builder bloodPressure(String v) { r.bloodPressure = v; return this; }
            public Builder temperature(BigDecimal v) { r.temperature = v; return this; }
            public Builder pulseRate(Integer v) { r.pulseRate = v; return this; }
            public Builder weight(BigDecimal v) { r.weight = v; return this; }
            public Builder symptoms(String v) { r.symptoms = v; return this; }
            public Builder examinationNotes(String v) { r.examinationNotes = v; return this; }
            public Builder diagnosis(String v) { r.diagnosis = v; return this; }
            public Builder prescription(String v) { r.prescription = v; return this; }
            public Builder doctorNotes(String v) { r.doctorNotes = v; return this; }
            public Builder followUpDate(LocalDate v) { r.followUpDate = v; return this; }
            public Builder createdAt(LocalDateTime v) { r.createdAt = v; return this; }
            public Response build() { return r; }
        }
    }
}
