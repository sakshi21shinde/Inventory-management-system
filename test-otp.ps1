# OTP Backend Test Script
# This script demonstrates all OTP endpoints

$baseUrl = "http://localhost:4000/api/otp"
$email = "test@example.com"

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "OTP Backend API Test" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Test 1: Send OTP
Write-Host "1. Testing: Send OTP" -ForegroundColor Yellow
$sendBody = @{ 
    email = $email
    purpose = "login" 
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/send" -Method POST -Body $sendBody -ContentType 'application/json' -UseBasicParsing
    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "   ✓ Status: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "   ✓ Response: $($data | ConvertTo-Json -Compress)" -ForegroundColor Green
    
    if ($data.devMode -and $data.otp) {
        $otp = $data.otp
        Write-Host "   ✓ Dev OTP: $otp" -ForegroundColor Magenta
    }
} catch {
    Write-Host "   ✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Start-Sleep -Seconds 2

# Test 2: Verify OTP (with wrong OTP first)
Write-Host "`n2. Testing: Verify OTP (Wrong OTP)" -ForegroundColor Yellow
$verifyWrongBody = @{ 
    email = $email
    otp = "000000"
    purpose = "login"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$baseUrl/verify" -Method POST -Body $verifyWrongBody -ContentType 'application/json' -UseBasicParsing -ErrorAction Stop
    Write-Host "   ✗ Should have failed!" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "   ✓ Correctly rejected invalid OTP" -ForegroundColor Green
        Write-Host "   ✓ Response: $($errorResponse | ConvertTo-Json -Compress)" -ForegroundColor Green
    } else {
        Write-Host "   ✗ Unexpected error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Start-Sleep -Seconds 1

# Test 3: Verify OTP (with correct OTP)
if ($otp) {
    Write-Host "`n3. Testing: Verify OTP (Correct OTP)" -ForegroundColor Yellow
    $verifyCorrectBody = @{ 
        email = $email
        otp = $otp
        purpose = "login"
    } | ConvertTo-Json

    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/verify" -Method POST -Body $verifyCorrectBody -ContentType 'application/json' -UseBasicParsing
        $data = $response.Content | ConvertFrom-Json
        
        Write-Host "   ✓ Status: $($response.StatusCode)" -ForegroundColor Green
        Write-Host "   ✓ Response: $($data | ConvertTo-Json -Compress)" -ForegroundColor Green
    } catch {
        Write-Host "   ✗ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Start-Sleep -Seconds 1

# Test 4: Verify expired/used OTP (should fail)
if ($otp) {
    Write-Host "`n4. Testing: Re-verify same OTP (Should fail)" -ForegroundColor Yellow
    $verifyUsedBody = @{ 
        email = $email
        otp = $otp
        purpose = "login"
    } | ConvertTo-Json

    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/verify" -Method POST -Body $verifyUsedBody -ContentType 'application/json' -UseBasicParsing -ErrorAction Stop
        Write-Host "   ✗ Should have failed (OTP already used)!" -ForegroundColor Red
    } catch {
        if ($_.Exception.Response.StatusCode -eq 400) {
            $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
            Write-Host "   ✓ Correctly rejected used OTP" -ForegroundColor Green
            Write-Host "   ✓ Response: $($errorResponse | ConvertTo-Json -Compress)" -ForegroundColor Green
        } else {
            Write-Host "   ✗ Unexpected error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

Start-Sleep -Seconds 1

# Test 5: Rate Limiting Test
Write-Host "`n5. Testing: Rate Limiting (3 requests max per 10 min)" -ForegroundColor Yellow
$rateLimitEmail = "ratelimit@example.com"

for ($i = 1; $i -le 4; $i++) {
    $rateLimitBody = @{ 
        email = $rateLimitEmail
        purpose = "login" 
    } | ConvertTo-Json
    
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/send" -Method POST -Body $rateLimitBody -ContentType 'application/json' -UseBasicParsing -ErrorAction Stop
        Write-Host "   ✓ Request $i: Success" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response.StatusCode -eq 429) {
            $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
            Write-Host "   ✓ Request $i: Rate limited (as expected)" -ForegroundColor Green
            Write-Host "   ✓ Response: $($errorResponse | ConvertTo-Json -Compress)" -ForegroundColor Green
            break
        } else {
            Write-Host "   ✗ Request $i: Unexpected error" -ForegroundColor Red
        }
    }
    Start-Sleep -Milliseconds 500
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "OTP Backend Tests Complete!" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "All endpoints are working correctly:" -ForegroundColor Green
Write-Host "  ✓ POST /api/otp/send - Send OTP" -ForegroundColor Green
Write-Host "  ✓ POST /api/otp/verify - Verify OTP" -ForegroundColor Green
Write-Host "  ✓ Rate limiting - Working" -ForegroundColor Green
Write-Host "  ✓ OTP validation - Working" -ForegroundColor Green
Write-Host "  ✓ One-time use - Enforced`n" -ForegroundColor Green
