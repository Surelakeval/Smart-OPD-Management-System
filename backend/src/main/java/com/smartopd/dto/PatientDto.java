package com.smartopd.dto;

import com.smartopd.entity.Patient.Gender;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

public class PatientDto {

    public static class Request {
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
        private String name;

        @NotNull(message = "Gender is required")
        private Gender gender;

        @NotNull(message = "Age is required")
        @Min(value = 0, message = "Age must be 0 or more")
        @Max(value = 120, message = "Age must be 120 or less")
        private Integer age;

        @NotBlank(message = "Phone is required")
        @Pattern(regexp = "^[6-9][0-9]{9}$", message = "Phone must be a valid 10-digit Indian mobile number")
        private String phone;

        public Request() {}
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Gender getGender() { return gender; }
        public void setGender(Gender gender) { this.gender = gender; }
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Request r = new Request();
            public Builder name(String v) { r.name = v; return this; }
            public Builder gender(Gender v) { r.gender = v; return this; }
            public Builder age(Integer v) { r.age = v; return this; }
            public Builder phone(String v) { r.phone = v; return this; }
            public Request build() { return r; }
        }
    }

    public static class Response {
        private Long id;
        private String patientCode;
        private String name;
        private Gender gender;
        private Integer age;
        private String phone;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Response() {}
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getPatientCode() { return patientCode; }
        public void setPatientCode(String patientCode) { this.patientCode = patientCode; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Gender getGender() { return gender; }
        public void setGender(Gender gender) { this.gender = gender; }
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        public LocalDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

        public static Builder builder() { return new Builder(); }
        public static class Builder {
            private final Response r = new Response();
            public Builder id(Long v) { r.id = v; return this; }
            public Builder patientCode(String v) { r.patientCode = v; return this; }
            public Builder name(String v) { r.name = v; return this; }
            public Builder gender(Gender v) { r.gender = v; return this; }
            public Builder age(Integer v) { r.age = v; return this; }
            public Builder phone(String v) { r.phone = v; return this; }
            public Builder createdAt(LocalDateTime v) { r.createdAt = v; return this; }
            public Builder updatedAt(LocalDateTime v) { r.updatedAt = v; return this; }
            public Response build() { return r; }
        }
    }
}
