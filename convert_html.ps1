try {
    Write-Host "Initializing Word COM Object..."
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0 # wdAlertsNone
    
    $htmlPath = "c:\systme_pos\rapport.html"
    $docxPath = "c:\systme_pos\rapport.docx"
    
    Write-Host "Opening HTML: $htmlPath"
    $doc = $word.Documents.Open($htmlPath, $false, $true, $false)
    
    Write-Host "Saving as DOCX: $docxPath"
    $doc.SaveAs([ref]$docxPath, [ref]16)
    
    Write-Host "Closing document..."
    $doc.Close()
    
    Write-Host "Quitting Word..."
    $word.Quit()
    
    Write-Host "Conversion from HTML completed successfully!"
} catch {
    Write-Host "Conversion failed with error: $_"
    if ($word) {
        try { $word.Quit() } catch {}
    }
}
