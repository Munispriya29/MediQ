$ErrorActionPreference = "Stop"

$baseUrl = "http://localhost:8080/api"
$abhaId = "147TEST" + (Get-Random -Minimum 1000 -Maximum 9999)
$aadhaar = "99998888" + (Get-Random -Minimum 1000 -Maximum 9999)

Write-Host "Registering patient $abhaId..."
$patientPayload = @{
    abhaId = $abhaId
    aadhaarCard = $aadhaar
    fullName = "Test Insurance Patient"
    phoneNumber = "9999999999"
    gender = "Male"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$baseUrl/patients/register" -Method Post -Body $patientPayload -ContentType "application/json" | Out-Null
Write-Host "Patient Registered."

Write-Host "Submitting test insurance claim for ABHA $abhaId..."
$claimPayload = @{
    patientAbhaId = $abhaId
    provider = "STAR_HEALTH"
    policyNumber = "POL-12345"
    amount = 5500.50
} | ConvertTo-Json

$res = Invoke-RestMethod -Uri "$baseUrl/insurance/claim" -Method Post -Body $claimPayload -ContentType "application/json"
Write-Host "Claim Submitted. Status: $($res.status), Message: $($res.message)"

Write-Host "Testing Policy Verification (Valid)..."
$verifyPayload = @{
    patientAbhaId = $abhaId
    provider = "STAR_HEALTH"
    policyNumber = "POL-12345"
} | ConvertTo-Json

$verifyValid = Invoke-RestMethod -Uri "$baseUrl/insurance/verify" -Method Post -Body $verifyPayload -ContentType "application/json"
Write-Host "Verification (Valid) Status: $($verifyValid.status)"

Write-Host "Testing Policy Verification (Invalid)..."
$verifyInvalidPayload = @{
    patientAbhaId = $abhaId
    provider = "STAR_HEALTH"
    policyNumber = "INVALID-999"
} | ConvertTo-Json

$verifyInvalid = Invoke-RestMethod -Uri "$baseUrl/insurance/verify" -Method Post -Body $verifyInvalidPayload -ContentType "application/json"
Write-Host "Verification (Invalid) Status: $($verifyInvalid.status)"

Write-Host "Test complete."
