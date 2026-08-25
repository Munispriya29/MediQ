package com.mediq.app.controller;

import com.mediq.app.model.Patient;
import com.mediq.app.model.MedicalRecord;
import com.mediq.app.repository.PatientRepository;
import com.mediq.app.repository.MedicalRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/patients")
@CrossOrigin(originPatterns = "*")
public class PatientController {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private MedicalRecordRepository medicalRecordRepository;

    // --- 1. SMART IDENTITY FETCH ---
    @GetMapping("/search/{identifier}")
    public ResponseEntity<?> getPatientByIdentity(@PathVariable String identifier) {
        return patientRepository.findByIdentity(identifier)
                .<ResponseEntity<?>>map(patient -> ResponseEntity.ok(patient))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("Identity not found in MediQ Mainframe."));
    }

    // --- 2. IDENTITY REGISTRATION & LOGIN ---
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String abhaId = credentials.get("abhaId");
        Optional<Patient> patientOpt = patientRepository.findByAbhaId(abhaId);
        if (patientOpt.isPresent()) {
            return ResponseEntity.ok(patientOpt.get());
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Patient not found");
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerPatient(@RequestBody Patient patient) {
        if (patientRepository.findByAbhaId(patient.getAbhaId()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("ABHA ID already registered.");
        }

        if (patientRepository.existsByAadhaarCard(patient.getAadhaarCard())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Aadhaar Card already exists.");
        }

        patient.setQueueStatus(Patient.PatientStatus.REGISTERED);
        return ResponseEntity.status(HttpStatus.CREATED).body(patientRepository.save(patient));
    }

    // --- 5. MEDICAL RECORDS ---
    @PostMapping("/{abhaId}/records")
    public ResponseEntity<?> addMedicalRecord(@PathVariable String abhaId, @RequestBody Map<String, String> payload) {
        Optional<Patient> patientOpt = patientRepository.findByAbhaId(abhaId);
        if (patientOpt.isEmpty())
            return ResponseEntity.notFound().build();

        Patient patient = patientOpt.get();
        String symptoms = payload.get("symptoms");
        String notes = payload.get("notes");

        MedicalRecord record = new MedicalRecord(patient, symptoms, notes);
        medicalRecordRepository.save(record);

        return ResponseEntity.ok(record);
    }

    @GetMapping("/{abhaId}/records")
    public ResponseEntity<?> getMedicalRecords(@PathVariable String abhaId) {
        Optional<Patient> patientOpt = patientRepository.findByAbhaId(abhaId);
        if (patientOpt.isEmpty())
            return ResponseEntity.notFound().build();

        return ResponseEntity.ok(patientOpt.get().getMedicalRecords());
    }

    // --- 3. QUEUE ENDPOINTS ---

    // NEW: Doctor's Waiting Room (This is where patients go after Reception)
    @GetMapping("/queue/waiting")
    public List<Patient> getWaitingQueue() {
        return patientRepository.findByQueueStatus(Patient.PatientStatus.WAITING);
    }

    // Patients currently inside the Doctor's Cabin
    @GetMapping("/queue/in-consultation")
    public List<Patient> getInConsultationQueue() {
        return patientRepository.findByQueueStatus(Patient.PatientStatus.IN_CONSULTATION);
    }

    @GetMapping("/queue/pharmacy")
    public List<Patient> getPharmacyQueue() {
        return patientRepository.findByQueueStatus(Patient.PatientStatus.PHARMACY);
    }

    // --- 4. TRAFFIC CONTROLLER ---
    @Autowired
    private com.mediq.app.service.QueueService queueService;

    @GetMapping("/{abhaId}/ewt")
    public ResponseEntity<Map<String, Object>> getEWT(@PathVariable String abhaId) {
        Patient patient = patientRepository.findByAbhaId(abhaId).orElseThrow();
        // EWT is calculated based on ALL waiting patients
        List<Patient> allWaiting = patientRepository.findByQueueStatus(Patient.PatientStatus.WAITING);
        int ewt = queueService.calculateEWT(patient, allWaiting);

        return ResponseEntity.ok(Map.of(
                "ewt", ewt,
                "position", allWaiting.indexOf(patient) + 1 // Rough estimate
        ));
    }

    @PatchMapping("/{abhaId}/status")
    public ResponseEntity<?> updateStatus(@PathVariable String abhaId, @RequestBody Map<String, Object> update) {
        Optional<Patient> patientOpt = patientRepository.findByAbhaId(abhaId);
        if (patientOpt.isPresent()) {
            Patient patient = patientOpt.get();
            try {
                if (update.containsKey("status")) {
                    String newStatusStr = (String) update.get("status");
                    Patient.PatientStatus newStatus = Patient.PatientStatus.valueOf(newStatusStr.toUpperCase());
                    patient.setQueueStatus(newStatus);

                    if (newStatus == Patient.PatientStatus.WAITING) {
                        patient.setCheckInTime(java.time.LocalDateTime.now());
                    }
                }

                if (update.containsKey("department")) {
                    patient.setAssignedDepartment((String) update.get("department"));
                }

                if (update.containsKey("priorityScore")) {
                    patient.setPriorityScore((Integer) update.get("priorityScore"));
                }

                if (update.containsKey("temperature")) {
                    patient.setTemperature((String) update.get("temperature"));
                }

                if (update.containsKey("bloodPressure")) {
                    patient.setBloodPressure((String) update.get("bloodPressure"));
                }

                if (update.containsKey("weight")) {
                    patient.setWeight((String) update.get("weight"));
                }

                return ResponseEntity.ok(patientRepository.save(patient));
            } catch (Exception e) {
                return ResponseEntity.badRequest().body("Invalid Status Node.");
            }
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Identity not found in MediQ Mainframe.");
    }
}
