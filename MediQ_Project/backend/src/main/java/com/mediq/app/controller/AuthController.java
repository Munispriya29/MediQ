package com.mediq.app.controller;

import com.mediq.app.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(originPatterns = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        return userRepository.findFirstByUsername(username)
                .filter(user -> user.getPassword().equals(password))
                .map(user -> ResponseEntity.ok(user)) // Sends ID, Username, and ROLE
                .orElse(ResponseEntity.status(401).body(null));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody com.mediq.app.dto.StaffRegistrationRequest request) {
        // 1. Validate Hospital Code (Simple simulation)
        if (!"MEDIQ-KEY-2026".equals(request.getHospitalCode())) {
            return ResponseEntity.status(403).body("Invalid Hospital Code. Access Denied.");
        }

        // 2. Check if username exists
        if (userRepository.findFirstByUsername(request.getUsername()).isPresent()) {
            return ResponseEntity.status(409).body("Username already taken.");
        }

        // 3. Create User
        com.mediq.app.model.User newUser = new com.mediq.app.model.User();
        newUser.setUsername(request.getUsername());
        newUser.setPassword(request.getPassword()); // In production, hash this!
        newUser.setRole(request.getPosition().toUpperCase()); // Ensure role matches Enum/String expectations

        userRepository.save(newUser);

        return ResponseEntity.status(201).body("Staff Account Created Successfully.");
    }
}
