package com.mediq.app.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import jakarta.persistence.JoinColumn;
import lombok.Data;

@Entity
@Data
public class PharmacyQueue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer predictedPrepTime; // In minutes
    private Integer priorityScore;

    @OneToOne
    @JoinColumn(name = "prescription_id")
    private Prescription prescription;
}
