try {
    # Suppress PDF conversion warning dialogs in registry
    foreach ($ver in @("15.0", "16.0", "17.0", "18.0")) {
        $path = "HKCU:\Software\Microsoft\Office\$ver\Word\Options"
        if (-not (Test-Path $path)) {
            New-Item -Path $path -Force -ErrorAction SilentlyContinue | Out-Null
        }
        New-ItemProperty -Path $path -Name "DisablePDFConverterWarning" -Value 1 -PropertyType DWORD -Force -ErrorAction SilentlyContinue | Out-Null
    }

    Write-Host "Initializing Word COM Object (Visible = True)..."
    $word = New-Object -ComObject Word.Application
    $word.Visible = $true
    $word.DisplayAlerts = 0 # wdAlertsNone

    $pdfPath = "c:\systme_pos\rapport.pdf"
    $docxPath = "c:\systme_pos\rapport.docx"
    
    Write-Host "Opening PDF: $pdfPath"
    $doc = $word.Documents.Open($pdfPath, $false, $true, $false)
    
    Write-Host "Saving as DOCX: $docxPath"
    $doc.SaveAs([ref]$docxPath, [ref]16)
    
    Write-Host "Closing document..."
    $doc.Close()
    
    Write-Host "Quitting Word..."
    $word.Quit()
    
    Write-Host "Conversion completed successfully!"
} catch {
    Write-Host "Conversion failed with error: $_"
    if ($word) {
        try { $word.Quit() } catch {}
    }
}
