package com.mediq.app.model;

import java.time.LocalDate;
import jakarta.persistence.*;

@Entity
public class MedicineStock {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String medicineName;

    private Integer quantity;
    private Integer reorderLevel;
    private LocalDate expiryDate;

    public MedicineStock() {
    }

    // Updated Constructor to include all fields
    public MedicineStock(String medicineName, Integer quantity, Integer reorderLevel, LocalDate expiryDate) {
        this.medicineName = medicineName;
        this.quantity = quantity;
        this.reorderLevel = reorderLevel;
        this.expiryDate = expiryDate;
    }

    // Standard Getters and Setters
    public Long getId() {
        return id;
    }

    public String getMedicineName() {
        return medicineName;
    }

    public void setMedicineName(String medicineName) {
        this.medicineName = medicineName;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Integer getReorderLevel() {
        return reorderLevel;
    }

    public void setReorderLevel(Integer reorderLevel) {
        this.reorderLevel = reorderLevel;
    }

    public LocalDate getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(LocalDate expiryDate) {
        this.expiryDate = expiryDate;
    }
}