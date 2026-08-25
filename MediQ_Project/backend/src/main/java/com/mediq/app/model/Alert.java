package com.mediq.app.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "alerts")
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String diseaseName;
    private int caseCount;
    private String severity; // CRITICAL, WARNING, INFO

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Alert() {
    }

    public Alert(String diseaseName, int caseCount, String severity) {
        this.diseaseName = diseaseName;
        this.caseCount = caseCount;
        this.severity = severity;
    }

    // Getters
    public Long getId() {
        return id;
    }

    public String getDiseaseName() {
        return diseaseName;
    }

    public int getCaseCount() {
        return caseCount;
    }

    public String getSeverity() {
        return severity;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setDiseaseName(String diseaseName) {
        this.diseaseName = diseaseName;
    }

    public void setCaseCount(int caseCount) {
        this.caseCount = caseCount;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
