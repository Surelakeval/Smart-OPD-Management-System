package com.smartopd.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "consultations",
    uniqueConstraints = @UniqueConstraint(name = "uk_consultation_appointment", columnNames = "appointment_id")
)
public class Consultation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "consultation_code", nullable = false, unique = true, length = 20)
    private String consultationCode;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = false, unique = true)
    private Appointment appointment;

    @Column(name = "blood_pressure", length = 10)
    private String bloodPressure;

    @Column(precision = 4, scale = 1)
    private BigDecimal temperature;

    @Column(name = "pulse_rate")
    private Integer pulseRate;

    @Column(precision = 5, scale = 1)
    private BigDecimal weight;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String symptoms;

    @Column(name = "examination_notes", columnDefinition = "TEXT")
    private String examinationNotes;

    @Column(columnDefinition = "TEXT")
    private String diagnosis;

    @Column(columnDefinition = "TEXT")
    private String prescription;

    @Column(name = "doctor_notes", columnDefinition = "TEXT")
    private String doctorNotes;

    @Column(name = "follow_up_date")
    private LocalDate followUpDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public Consultation() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getConsultationCode() { return consultationCode; }
    public void setConsultationCode(String consultationCode) { this.consultationCode = consultationCode; }
    public Appointment getAppointment() { return appointment; }
    public void setAppointment(Appointment appointment) { this.appointment = appointment; }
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

    // Builder
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final Consultation c = new Consultation();
        public Builder id(Long id) { c.id = id; return this; }
        public Builder consultationCode(String code) { c.consultationCode = code; return this; }
        public Builder appointment(Appointment appt) { c.appointment = appt; return this; }
        public Builder bloodPressure(String bp) { c.bloodPressure = bp; return this; }
        public Builder temperature(BigDecimal t) { c.temperature = t; return this; }
        public Builder pulseRate(Integer p) { c.pulseRate = p; return this; }
        public Builder weight(BigDecimal w) { c.weight = w; return this; }
        public Builder symptoms(String s) { c.symptoms = s; return this; }
        public Builder examinationNotes(String e) { c.examinationNotes = e; return this; }
        public Builder diagnosis(String d) { c.diagnosis = d; return this; }
        public Builder prescription(String p) { c.prescription = p; return this; }
        public Builder doctorNotes(String n) { c.doctorNotes = n; return this; }
        public Builder followUpDate(LocalDate d) { c.followUpDate = d; return this; }
        public Consultation build() { return c; }
    }
}
