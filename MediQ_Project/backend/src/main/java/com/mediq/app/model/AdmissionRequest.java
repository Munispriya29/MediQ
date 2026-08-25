package com.mediq.app.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "admission_requests")
public class AdmissionRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    private String doctorId; // Storing Doctor ID as string for now
    private String recommendedWard; // ICU, GENERAL, PRIVATE
    private LocalDateTime requestTime;

    @Enumerated(EnumType.STRING)
    private RequestStatus status;

    public enum RequestStatus {
        PENDING, COMPLETED
    }

    public AdmissionRequest() {
    }

    public AdmissionRequest(Patient patient, String doctorId, String recommendedWard) {
        this.patient = patient;
        this.doctorId = doctorId;
        this.recommendedWard = recommendedWard;
        this.requestTime = LocalDateTime.now();
        this.status = RequestStatus.PENDING;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Patient getPatient() {
        return patient;
    }

    public void setPatient(Patient patient) {
        this.patient = patient;
    }

    public String getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(String doctorId) {
        this.doctorId = doctorId;
    }

    public String getRecommendedWard() {
        return recommendedWard;
    }

    public void setRecommendedWard(String recommendedWard) {
        this.recommendedWard = recommendedWard;
    }

    public LocalDateTime getRequestTime() {
        return requestTime;
    }

    public void setRequestTime(LocalDateTime requestTime) {
        this.requestTime = requestTime;
    }

    public RequestStatus getStatus() {
        return status;
    }

    public void setStatus(RequestStatus status) {
        this.status = status;
    }
}
