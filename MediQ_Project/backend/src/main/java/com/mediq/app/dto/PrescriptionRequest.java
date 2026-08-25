package com.mediq.app.dto;

import java.util.List;

public class PrescriptionRequest {
    private String abhaId;
    private String name;
    private String age; // Added
    private String diagnosis;
    private String symptoms; // Added
    private String insurance; // Added
    private List<MedicineItemRequest> medicines;

    // --- INNER CLASS ---
    public static class MedicineItemRequest {
        private String name;
        private String dosage;
        private int minDays;
        private int maxDays;

        // Getters and Setters for MedicineItemRequest
        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getDosage() {
            return dosage;
        }

        public void setDosage(String dosage) {
            this.dosage = dosage;
        }

        public int getMinDays() {
            return minDays;
        }

        public void setMinDays(int minDays) {
            this.minDays = minDays;
        }

        public int getMaxDays() {
            return maxDays;
        }

        public void setMaxDays(int maxDays) {
            this.maxDays = maxDays;
        }
    }

    // --- GETTERS AND SETTERS for PrescriptionRequest ---
    public String getAbhaId() {
        return abhaId;
    }

    public void setAbhaId(String abhaId) {
        this.abhaId = abhaId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAge() {
        return age;
    }

    public void setAge(String age) {
        this.age = age;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(String symptoms) {
        this.symptoms = symptoms;
    }

    public String getInsurance() {
        return insurance;
    }

    public void setInsurance(String insurance) {
        this.insurance = insurance;
    }

    public List<MedicineItemRequest> getMedicines() {
        return medicines;
    }

    public void setMedicines(List<MedicineItemRequest> medicines) {
        this.medicines = medicines;
    }
}