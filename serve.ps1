# PowerShell helper to serve the folder on port 5000
# Usage: Right-click > Run with PowerShell or run from PowerShell:
#   ./serve.ps1
$port = 5000
Write-Output "Starting static server on http://localhost:$port"
# Try Python (recommended)
try {
    & python -m http.server $port
    exit 0
} catch {
    # Try `py` as fallback (Windows)
    try { & py -3 -m http.server $port; exit 0 } catch {
        Write-Output "Python not found or failed. Trying Node http-server (npx)..."
        # Try npx (temporary run)
        try { npx http-server -p $port; exit 0 } catch {
            Write-Error "Could not find Python or npx/http-server. Install Python or run: npx http-server -p 5000";
            exit 1
        }
    }
}
