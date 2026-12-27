Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'GetAwaiter' -and $_.GetParameters().Count -eq 1 })[0]

function Await($WinRtTask) {
    try {
        $awaiter = $asTaskGeneric.MakeGenericMethod($WinRtTask.GetType().GetGenericArguments()[0]).Invoke($null, @($WinRtTask))
        return $awaiter.GetResult()
    } catch {
        return $WinRtTask.GetAwaiter().GetResult()
    }
}

[Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime] | Out-Null
$filepath = [System.IO.Path]::GetFullPath("c:\systme_pos\1778259658951.pdf")
$fileTask = [Windows.Storage.StorageFile]::GetFileFromPathAsync($filepath)
$file = Await($fileTask)

$pdfTask = [Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)
$pdf = Await($pdfTask)

Write-Host "PageCount: $($pdf.PageCount)"
