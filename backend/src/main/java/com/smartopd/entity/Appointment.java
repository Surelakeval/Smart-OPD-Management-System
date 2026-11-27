package com.smartopd.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "appointments",
    indexes = {
        @Index(name = "idx_appt_date", columnList = "appointment_date"),
        @Index(name = "idx_appt_status", columnList = "status"),
        @Index(name = "idx_appt_doctor", columnList = "doctor_id")
    },
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_appt_code", columnNames = "appointment_code"),
        @UniqueConstraint(name = "uk_doctor_date_token", columnNames = {"doctor_id", "appointment_date", "token_number"})
    }
)
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "appointment_code", nullable = false, unique = true, length = 20)
    private String appointmentCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Column(name = "appointment_date", nullable = false)
    private LocalDate appointmentDate;

    @Column(name = "appointment_time", nullable = false)
    private LocalTime appointmentTime;

    @Column(name = "token_number", nullable = false)
    private Integer tokenNumber;

    @Column(length = 500)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AppointmentStatus status;

    @Column(name = "walk_in", nullable = false)
    private Boolean walkIn;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @OneToOne(mappedBy = "appointment", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Consultation consultation;

    public enum AppointmentStatus { BOOKED, CHECKED_IN, IN_PROGRESS, COMPLETED, CANCELLED }

    public Appointment() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getAppointmentCode() { return appointmentCode; }
    public void setAppointmentCode(String appointmentCode) { this.appointmentCode = appointmentCode; }
    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }
    public Doctor getDoctor() { return doctor; }
    public void setDoctor(Doctor doctor) { this.doctor = doctor; }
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
    public Consultation getConsultation() { return consultation; }
    public void setConsultation(Consultation consultation) { this.consultation = consultation; }

    // Builder
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final Appointment a = new Appointment();
        public Builder id(Long id) { a.id = id; return this; }
        public Builder appointmentCode(String c) { a.appointmentCode = c; return this; }
        public Builder patient(Patient p) { a.patient = p; return this; }
        public Builder doctor(Doctor d) { a.doctor = d; return this; }
        public Builder appointmentDate(LocalDate date) { a.appointmentDate = date; return this; }
        public Builder appointmentTime(LocalTime time) { a.appointmentTime = time; return this; }
        public Builder tokenNumber(Integer token) { a.tokenNumber = token; return this; }
        public Builder reason(String r) { a.reason = r; return this; }
        public Builder status(AppointmentStatus s) { a.status = s; return this; }
        public Builder walkIn(Boolean w) { a.walkIn = w; return this; }
        public Appointment build() { return a; }
    }
}
