package com.mediq.app.controller;

import com.mediq.app.model.Patient;
import com.mediq.app.repository.PatientRepository;
import com.mediq.app.service.QueueService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/doctor")
@CrossOrigin(originPatterns = "*")
public class DoctorController {

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private QueueService queueService;

    // View the live queue of patients who have checked in at Reception
    @GetMapping("/waiting-queue")
    public List<Patient> getWaitingQueue() {
        // Fetch all waiting patients and sort them via QueueService
        List<Patient> allWaiting = patientRepository.findByQueueStatus(Patient.PatientStatus.WAITING);
        return queueService.getSortedQueue(allWaiting);
    }

    // Call the patient: Changes status to 'IN_CONSULTATION'
    @PutMapping("/call-patient/{id}")
    public Patient callPatient(@PathVariable Long id) {
        Patient patient = patientRepository.findById(id).orElseThrow();
        patient.setQueueStatus(Patient.PatientStatus.IN_CONSULTATION);

        // This is where the 'Signal' is logged
        System.out.println("ALERT: Patient " + patient.getFullName() + " please proceed to Cabin 1.");

        return patientRepository.save(patient);
    }

    // Once consultation is done, Doctor sends them to Pharmacy
    @PutMapping("/complete-consultation/{id}")
    public void completeConsultation(@PathVariable Long id) {
        Patient patient = patientRepository.findById(id).orElseThrow();
        patient.setQueueStatus(Patient.PatientStatus.PHARMACY);
        patientRepository.save(patient);
    }
}
