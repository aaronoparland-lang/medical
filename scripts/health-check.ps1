# Health check script for all services (Windows PowerShell)

param(
    [int]$FrontendPort = 3000,
    [int]$BackendPort = 3002,
    [int]$AnalyticsPort = 5000,
    [int]$PostgresPort = 5432,
    [int]$RedisPort = 6379
)

# Colors for output
$Red = "Red"
$Green = "Green"
$Yellow = "Yellow"
$White = "White"

# Function to check service health
function Test-ServiceHealth {
    param(
        [string]$ServiceName,
        [string]$Url,
        [int]$Timeout = 10
    )
    
    Write-Host "Checking $ServiceName... " -NoNewline
    
    try {
        $response = Invoke-WebRequest -Uri $Url -TimeoutSec $Timeout -UseBasicParsing -ErrorAction Stop
        if ($response.StatusCode -eq 200) {
            Write-Host "OK Healthy" -ForegroundColor $Green
            return $true
        } else {
            Write-Host "FAIL Unhealthy (Status: $($response.StatusCode))" -ForegroundColor $Red
            return $false
        }
    } catch {
        Write-Host "FAIL Unhealthy (Error: $($_.Exception.Message))" -ForegroundColor $Red
        return $false
    }
}

# Function to check database connection
function Test-DatabaseConnection {
    Write-Host "Checking PostgreSQL... " -NoNewline
    
    try {
        # Try to connect using Test-NetConnection
        $result = Test-NetConnection -ComputerName localhost -Port $PostgresPort -InformationLevel Quiet -ErrorAction Stop
        if ($result.TcpTestSucceeded) {
            Write-Host "OK Healthy" -ForegroundColor $Green
            return $true
        } else {
            Write-Host "FAIL Unhealthy" -ForegroundColor $Red
            return $false
        }
    } catch {
        Write-Host "FAIL Unhealthy (Error: $($_.Exception.Message))" -ForegroundColor $Red
        return $false
    }
}

# Function to check Redis connection
function Test-RedisConnection {
    Write-Host "Checking Redis... " -NoNewline
    
    try {
        # Try to connect using Test-NetConnection
        $result = Test-NetConnection -ComputerName localhost -Port $RedisPort -InformationLevel Quiet -ErrorAction Stop
        if ($result.TcpTestSucceeded) {
            Write-Host "OK Healthy" -ForegroundColor $Green
            return $true
        } else {
            Write-Host "FAIL Unhealthy" -ForegroundColor $Red
            return $false
        }
    } catch {
        Write-Host "FAIL Unhealthy (Error: $($_.Exception.Message))" -ForegroundColor $Red
        return $false
    }
}

# Function to check if port is listening
function Test-PortListening {
    param([int]$Port)
    
    try {
        $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        return $connection -ne $null
    } catch {
        return $false
    }
}

# Main health check
Write-Host "=== MedTrack Hub Health Check ===" -ForegroundColor $Yellow
Write-Host ""

# Check all services
$failed = 0

# Check if services are listening on ports
Write-Host "=== Port Availability Check ===" -ForegroundColor $Yellow
if (Test-PortListening -Port $FrontendPort) {
    Write-Host ("Frontend port " + $FrontendPort + ": OK Listening") -ForegroundColor $Green
} else {
    Write-Host ("Frontend port " + $FrontendPort + ": FAIL Not listening") -ForegroundColor $Red
    $failed++
}

if (Test-PortListening -Port $BackendPort) {
    Write-Host ("Backend port " + $BackendPort + ": OK Listening") -ForegroundColor $Green
} else {
    Write-Host ("Backend port " + $BackendPort + ": FAIL Not listening") -ForegroundColor $Red
    $failed++
}

if (Test-PortListening -Port $AnalyticsPort) {
    Write-Host ("Analytics port " + $AnalyticsPort + ": OK Listening") -ForegroundColor $Green
} else {
    Write-Host ("Analytics port " + $AnalyticsPort + ": FAIL Not listening") -ForegroundColor $Red
    $failed++
}

Write-Host ""

# Check service health endpoints
Write-Host "=== Service Health Check ===" -ForegroundColor $Yellow
Test-ServiceHealth -ServiceName "Frontend" -Url "http://localhost:$FrontendPort/api/health" | Out-Null
if (-not $?) { $failed++ }

Test-ServiceHealth -ServiceName "Backend API" -Url "http://localhost:$BackendPort/api/health" | Out-Null
if (-not $?) { $failed++ }

Test-ServiceHealth -ServiceName "Analytics API" -Url "http://localhost:$AnalyticsPort/health" | Out-Null
if (-not $?) { $failed++ }

Write-Host ""

# Check infrastructure
Write-Host "=== Infrastructure Check ===" -ForegroundColor $Yellow
Test-DatabaseConnection | Out-Null
if (-not $?) { $failed++ }

Test-RedisConnection | Out-Null
if (-not $?) { $failed++ }

Write-Host ""

# Summary
if ($failed -eq 0) {
    Write-Host "All services are healthy! OK" -ForegroundColor $Green
    exit 0
} else {
    Write-Host "$failed service(s) are unhealthy! FAIL" -ForegroundColor $Red
    exit 1
}
