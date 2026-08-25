package com.mediq.app.model;

import jakarta.persistence.*;

@Entity
@Table(name = "beds")
public class Bed {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String bedNumber;

    @Enumerated(EnumType.STRING)
    private BedCategory category;

    private boolean isOccupied;

    @ManyToOne
    @JoinColumn(name = "patient_id")
    private Patient patient;

    public Bed() {
    }

    public Bed(String bedNumber, BedCategory category) {
        this.bedNumber = bedNumber;
        this.category = category;
        this.isOccupied = false;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBedNumber() {
        return bedNumber;
    }

    public void setBedNumber(String bedNumber) {
        this.bedNumber = bedNumber;
    }

    public BedCategory getCategory() {
        return category;
    }

    public void setCategory(BedCategory category) {
        this.category = category;
    }

    public boolean isOccupied() {
        return isOccupied;
    }

    public void setOccupied(boolean occupied) {
        isOccupied = occupied;
    }

    public Patient getPatient() {
        return patient;
    }

    public void setPatient(Patient patient) {
        this.patient = patient;
    }
}
