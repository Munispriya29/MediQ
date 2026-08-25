package com.mediq.app.controller;

import com.mediq.app.model.Bed;
import com.mediq.app.model.Patient;
import com.mediq.app.model.AdmissionRequest;
import com.mediq.app.repository.BedRepository;
import com.mediq.app.repository.PatientRepository;
import com.mediq.app.repository.AdmissionRequestRepository;
import com.mediq.app.service.BedService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/beds")
@CrossOrigin(originPatterns = "*")
public class BedController {

    @Autowired
    private BedRepository bedRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private BedService bedService;

    @Autowired
    private AdmissionRequestRepository admissionRequestRepository;

    @GetMapping
    public List<Bed> getAllBeds() {
        return bedRepository.findAll();
    }

    @PostMapping("/initialize")
    public void initializeBeds() {
        bedService.seedBeds();
    }

    @PatchMapping("/{bedId}/assign/{patientId}")
    public ResponseEntity<?> assignPatient(@PathVariable Long bedId, @PathVariable Long patientId) {
        try {
            Bed bed = bedRepository.findById(bedId)
                    .orElseThrow(() -> new RuntimeException("Bed not found"));
            Patient patient = patientRepository.findById(patientId)
                    .orElseThrow(() -> new RuntimeException("Patient not found"));

            // 0. Auto-discharge patient from any previous bed
            bedRepository.findByPatient(patient).ifPresent(oldBed -> {
                oldBed.setOccupied(false);
                oldBed.setPatient(null);
                bedRepository.save(oldBed);
            });

            // 1. Assign Bed
            bed.setOccupied(true);
            bed.setPatient(patient);

            // 2. Update Patient Status
            patient.setQueueStatus(Patient.PatientStatus.ADMITTED);
            patientRepository.save(patient);

            // 3. Close Admission Requests if any exist
            try {
                List<AdmissionRequest> requests = admissionRequestRepository
                        .findByPatientAndStatus(patient, AdmissionRequest.RequestStatus.PENDING);
                for (AdmissionRequest req : requests) {
                    req.setStatus(AdmissionRequest.RequestStatus.COMPLETED);
                    admissionRequestRepository.save(req);
                }
            } catch (Exception e) {
                System.err.println("WARN: Could not close admission requests: " + e.getMessage());
                // Non-fatal — continue with bed assignment
            }

            Bed savedBed = bedRepository.save(bed);

            // Return a simple map instead of the full entity to avoid serialization issues
            return ResponseEntity.ok(Map.of(
                    "id", savedBed.getId(),
                    "bedNumber", savedBed.getBedNumber(),
                    "category", savedBed.getCategory().toString(),
                    "occupied", savedBed.isOccupied(),
                    "patientName", patient.getFullName() != null ? patient.getFullName() : "Unknown"));
        } catch (Exception e) {
            System.err.println("BED ASSIGN ERROR: " + e.getClass().getName() + " — " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/discharge")
    public ResponseEntity<?> dischargePatient(@PathVariable Long id) {
        try {
            Bed bed = bedRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Bed not found"));
            bed.setOccupied(false);
            bed.setPatient(null);
            Bed savedBed = bedRepository.save(bed);

            return ResponseEntity.ok(Map.of(
                    "id", savedBed.getId(),
                    "bedNumber", savedBed.getBedNumber(),
                    "category", savedBed.getCategory().toString(),
                    "occupied", false));
        } catch (Exception e) {
            System.err.println("BED DISCHARGE ERROR: " + e.getMessage());
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
}
