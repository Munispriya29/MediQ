package com.mediq.app.controller;

import com.mediq.app.service.SymptomAIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(originPatterns = "*")
public class SymptomAIController {

    @Autowired
    private SymptomAIService symptomAIService;

    @GetMapping("/predict-department")
    public List<Map<String, Object>> predict(@RequestParam String symptoms) {
        return symptomAIService.predictDepartment(symptoms);
    }
}
