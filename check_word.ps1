try {
    $word = New-Object -ComObject Word.Application
    if ($word) {
        Write-Host "Word is available!"
        $word.Quit()
    } else {
        Write-Host "Word is NOT available"
    }
} catch {
    Write-Host "Word error: $_"
}
