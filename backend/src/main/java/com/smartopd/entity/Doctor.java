package com.smartopd.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "doctors",
    uniqueConstraints = @UniqueConstraint(name = "uk_doctor_code", columnNames = "doctor_code")
)
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "doctor_code", nullable = false, unique = true, length = 10)
    private String doctorCode;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 100)
    private String specialization;

    @Column(nullable = false, length = 100)
    private String department;

    @Column(nullable = false, length = 15)
    private String phone;

    @Column(nullable = false)
    private Boolean available;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "doctor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Appointment> appointments;

    public Doctor() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDoctorCode() { return doctorCode; }
    public void setDoctorCode(String doctorCode) { this.doctorCode = doctorCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSpecialization() { return specialization; }
    public void setSpecialization(String specialization) { this.specialization = specialization; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public Boolean getAvailable() { return available; }
    public void setAvailable(Boolean available) { this.available = available; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public List<Appointment> getAppointments() { return appointments; }
    public void setAppointments(List<Appointment> appointments) { this.appointments = appointments; }

    // Builder
    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final Doctor d = new Doctor();
        public Builder id(Long id) { d.id = id; return this; }
        public Builder doctorCode(String c) { d.doctorCode = c; return this; }
        public Builder name(String n) { d.name = n; return this; }
        public Builder specialization(String s) { d.specialization = s; return this; }
        public Builder department(String dept) { d.department = dept; return this; }
        public Builder phone(String p) { d.phone = p; return this; }
        public Builder available(Boolean a) { d.available = a; return this; }
        public Doctor build() { return d; }
    }
}
