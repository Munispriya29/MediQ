$ErrorActionPreference = "Stop"

$baseUrl = "http://localhost:8080/api"
$abhaId = "147TEST" + (Get-Random -Minimum 1000 -Maximum 9999)
$aadhaar = "99998888" + (Get-Random -Minimum 1000 -Maximum 9999)

Write-Host "Registering patient $abhaId..."
$patientPayload = @{
    abhaId = $abhaId
    aadhaarCard = $aadhaar
    fullName = "Test Dengue Patient"
    phoneNumber = "9999999999"
    gender = "Male"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$baseUrl/patients/register" -Method Post -Body $patientPayload -ContentType "application/json" | Out-Null
Write-Host "Patient Registered."

Write-Host "Adding 4 Dengue prescriptions for patient ABHA $abhaId..."
for ($i=1; $i -le 4; $i++) {
    $rxPayload = @{
        patientAbhaId = $abhaId
        diagnosis = "Dengue"
        items = @(
            @{ medicineName = "Paracetamol 650mg"; dosage = "1-1-1"; minDays = 5; maxDays = 5 }
        )
    } | ConvertTo-Json -Depth 3

    Invoke-RestMethod -Uri "$baseUrl/prescriptions" -Method Post -Body $rxPayload -ContentType "application/json" | Out-Null
    Write-Host "Prescription $i added."
}

Write-Host "Test data created successfully! Outbreak Tracker will scan within 10 seconds."
