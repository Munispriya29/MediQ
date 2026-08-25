package com.mediq.app.service;

import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Random;

@Service
public class QueueService {

    private static final int AVG_CONSULTATION_TIME_MINS = 15;

    public java.util.List<com.mediq.app.model.Patient> getSortedQueue(
            java.util.List<com.mediq.app.model.Patient> patients) {
        return patients.stream()
                .filter(p -> "WAITING".equals(p.getQueueStatus().name())) // Only waiting patients
                .sorted(java.util.Comparator
                        .comparingInt(com.mediq.app.model.Patient::getPriorityScore).reversed() // High priority first
                                                                                                // (999 > 0)
                        .thenComparing(com.mediq.app.model.Patient::getCheckInTime,
                                java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder()))) // Earliest
                                                                                                      // check-in first
                .collect(java.util.stream.Collectors.toList());
    }

    public int calculateEWT(com.mediq.app.model.Patient patient,
            java.util.List<com.mediq.app.model.Patient> allWaitingPatients) {
        java.util.List<com.mediq.app.model.Patient> sortedQueue = getSortedQueue(allWaitingPatients);

        int position = -1;
        for (int i = 0; i < sortedQueue.size(); i++) {
            if (sortedQueue.get(i).getId().equals(patient.getId())) {
                position = i;
                break;
            }
        }

        if (position == -1)
            return 0; // Not in queue or already processed
        return position * AVG_CONSULTATION_TIME_MINS;
    }

    public LocalDateTime calculateOptimalPickupTime(int medicineCount) {
        LocalDateTime now = LocalDateTime.now();

        // 1. BASE TIME: 60 seconds for administrative overhead
        int totalSeconds = 60;

        // 2. PICKING TIME: 45 seconds per medicine item
        totalSeconds += (medicineCount * 45);

        // 3. CROWD FACTOR: Small random delay (30 to 180 seconds)
        int crowdDelaySeconds = new Random().nextInt(150) + 30;
        totalSeconds += crowdDelaySeconds;

        System.out.println("AI CALC: " + medicineCount + " items = " + (totalSeconds / 60) + " mins wait.");

        return now.plusSeconds(totalSeconds);
    }
}