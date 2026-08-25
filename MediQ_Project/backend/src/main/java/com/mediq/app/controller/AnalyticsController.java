package com.mediq.app.controller;

import com.mediq.app.model.Alert;
import com.mediq.app.repository.AlertRepository;
import com.mediq.app.service.OutbreakTrackerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin(originPatterns = "*")
public class AnalyticsController {

    @Autowired
    private OutbreakTrackerService outbreakTrackerService;

    @Autowired
    private AlertRepository alertRepository;

    @GetMapping("/disease-trends")
    public ResponseEntity<Map<String, Integer>> getDiseaseTrends(@RequestParam(defaultValue = "48") int hours) {
        Map<String, Integer> trends = outbreakTrackerService.getDiseaseTrends(hours);
        return ResponseEntity.ok(trends);
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<Alert>> getActiveAlerts() {
        // Return mostly recent alerts
        List<Alert> criticalAlerts = alertRepository.findBySeverityOrderByCreatedAtDesc("CRITICAL");
        return ResponseEntity.ok(criticalAlerts);
    }
}
