package com.mediq.app.dto;

import lombok.Data;

@Data
public class StaffRegistrationRequest {
    private String fullName;
    private String position; // DOCTOR, PHARMACY, RECEPTION
    private String hospitalCode; // Validation key
    private String username;
    private String password;
}
