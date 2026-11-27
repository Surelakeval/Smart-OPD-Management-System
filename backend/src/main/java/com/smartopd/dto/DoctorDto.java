package com.smartopd.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public class DoctorDto {

    public static class Request {
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100)
        private String name;

        @NotBlank(message = "Specialization is required")
        private String specialization;

        @NotBlank(message = "Department is required")
        private String department;

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Phone must be a valid 10-digit Indian mobile number")
        private String phone;

        private Boolean available = true;

        public Request() {}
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

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Request r = new Request();
            public Builder name(String v) { r.name = v; return this; }
            public Builder specialization(String v) { r.specialization = v; return this; }
            public Builder department(String v) { r.department = v; return this; }
            public Builder phone(String v) { r.phone = v; return this; }
            public Builder available(Boolean v) { r.available = v; return this; }
            public Request build() { return r; }
        }
    }

    public static class Response {
        private Long id;
        private String doctorCode;
        private String name;
        private String specialization;
        private String department;
        private String phone;
        private Boolean available;
        private LocalDateTime createdAt;

        public Response() {}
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

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Response r = new Response();
            public Builder id(Long v) { r.id = v; return this; }
            public Builder doctorCode(String v) { r.doctorCode = v; return this; }
            public Builder name(String v) { r.name = v; return this; }
            public Builder specialization(String v) { r.specialization = v; return this; }
            public Builder department(String v) { r.department = v; return this; }
            public Builder phone(String v) { r.phone = v; return this; }
            public Builder available(Boolean v) { r.available = v; return this; }
            public Builder createdAt(LocalDateTime v) { r.createdAt = v; return this; }
            public Response build() { return r; }
        }
    }

    public static class SlotResponse {
        private String time;
        private boolean available;
        private Long appointmentId;

        public SlotResponse() {}
        public String getTime() { return time; }
        public void setTime(String time) { this.time = time; }
        public boolean isAvailable() { return available; }
        public void setAvailable(boolean available) { this.available = available; }
        public Long getAppointmentId() { return appointmentId; }
        public void setAppointmentId(Long appointmentId) { this.appointmentId = appointmentId; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final SlotResponse r = new SlotResponse();
            public Builder time(String v) { r.time = v; return this; }
            public Builder available(boolean v) { r.available = v; return this; }
            public Builder appointmentId(Long v) { r.appointmentId = v; return this; }
            public SlotResponse build() { return r; }
        }
    }
}
