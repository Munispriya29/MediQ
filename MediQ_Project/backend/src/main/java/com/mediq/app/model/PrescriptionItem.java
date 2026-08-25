package com.mediq.app.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "prescription_items")
public class PrescriptionItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "prescription_id")
    @JsonIgnore // Critical: Prevents StackOverflowError during JSON serialization
    private Prescription prescription;

    private String medicineName;
    private String dosage; // Matches "1-0-1" logic from Doctor Terminal

    // Using Integer to allow nulls if duration isn't specified
    private Integer minDays;
    private Integer maxDays;

    // --- CONSTRUCTORS ---
    public PrescriptionItem() {
    }

    public PrescriptionItem(String medicineName, String dosage, Integer minDays, Integer maxDays) {
        this.medicineName = medicineName;
        this.dosage = dosage;
        this.minDays = minDays;
        this.maxDays = maxDays;
    }

    // --- GETTERS & SETTERS ---
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Prescription getPrescription() {
        return prescription;
    }

    public void setPrescription(Prescription prescription) {
        this.prescription = prescription;
    }

    public String getMedicineName() {
        return medicineName;
    }

    public void setMedicineName(String medicineName) {
        this.medicineName = medicineName;
    }

    public String getDosage() {
        return dosage;
    }

    public void setDosage(String dosage) {
        this.dosage = dosage;
    }

    public Integer getMinDays() {
        return minDays;
    }

    public void setMinDays(Integer minDays) {
        this.minDays = minDays;
    }

    public Integer getMaxDays() {
        return maxDays;
    }

    public void setMaxDays(Integer maxDays) {
        this.maxDays = maxDays;
    }
}