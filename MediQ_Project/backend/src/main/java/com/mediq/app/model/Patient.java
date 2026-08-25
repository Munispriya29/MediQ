package com.mediq.app.model;

import jakarta.persistence.*;
import java.util.List;
import java.util.ArrayList;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "patients")
public class Patient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String abhaId;

    @Column(unique = true, nullable = false)
    private String aadhaarCard;

    private String fullName;
    private String phoneNumber;
    private String gender;
    private String insuranceProvider;
    private String assignedDepartment; // NEW FIELD for AI Mapping

    private java.time.LocalDateTime checkInTime; // For EWT Calculation
    private int priorityScore = 0; // 0=Normal, 999=Emergency

    // VITALS
    private String temperature;
    private String bloodPressure;
    private String weight;

    @Enumerated(EnumType.STRING)
    private PatientStatus queueStatus;

    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Prescription> prescriptions = new ArrayList<>();

    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<MedicalRecord> medicalRecords = new ArrayList<>();

    public enum PatientStatus {
        REGISTERED, WAITING, IN_CONSULTATION, PHARMACY, COMPLETED, ADMIT_PENDING, ADMITTED
    }

    public Patient() {
    }

    // GETTERS AND SETTERS
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAbhaId() {
        return abhaId;
    }

    public void setAbhaId(String abhaId) {
        this.abhaId = abhaId;
    }

    public String getAadhaarCard() {
        return aadhaarCard;
    }

    public void setAadhaarCard(String aadhaarCard) {
        this.aadhaarCard = aadhaarCard;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getInsuranceProvider() {
        return insuranceProvider;
    } // ADDED

    public void setInsuranceProvider(String insuranceProvider) {
        this.insuranceProvider = insuranceProvider;
    }

    public String getAssignedDepartment() {
        return assignedDepartment;
    }

    public void setAssignedDepartment(String assignedDepartment) {
        this.assignedDepartment = assignedDepartment;
    }

    public java.time.LocalDateTime getCheckInTime() {
        return checkInTime;
    }

    public void setCheckInTime(java.time.LocalDateTime checkInTime) {
        this.checkInTime = checkInTime;
    }

    public int getPriorityScore() {
        return priorityScore;
    }

    public void setPriorityScore(int priorityScore) {
        this.priorityScore = priorityScore;
    }

    public String getTemperature() {
        return temperature;
    }

    public void setTemperature(String temperature) {
        this.temperature = temperature;
    }

    public String getBloodPressure() {
        return bloodPressure;
    }

    public void setBloodPressure(String bloodPressure) {
        this.bloodPressure = bloodPressure;
    }

    public String getWeight() {
        return weight;
    }

    public void setWeight(String weight) {
        this.weight = weight;
    }

    public PatientStatus getQueueStatus() {
        return queueStatus;
    }

    public void setQueueStatus(PatientStatus queueStatus) {
        this.queueStatus = queueStatus;
    }

    public List<MedicalRecord> getMedicalRecords() {
        return medicalRecords;
    }

    public void setMedicalRecords(List<MedicalRecord> medicalRecords) {
        this.medicalRecords = medicalRecords;
    }
}