const fs = require('fs');
const xmlPath = 'c:/systme_pos/extracted_docx/word/document.xml';
const outPath = 'c:/systme_pos/rapport_stage_hamza_hasnae_text.txt';

try {
  const xmlContent = fs.readFileSync(xmlPath, 'utf8');
  
  // w:t tag contains text in DOCX XML
  const regex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
  let match;
  let text = '';
  
  while ((match = regex.exec(xmlContent)) !== null) {
    text += match[1] + ' ';
  }
  
  // Format line breaks slightly (e.g. replace double spaces or add newlines for paragraphs w:p)
  // Let's also do a simple tag-based paragraph parsing for better readability
  let formattedText = '';
  const pRegex = /<w:p[^>]*>([\s\S]*?)<\/w:p>/g;
  
  while ((pMatch = pRegex.exec(xmlContent)) !== null) {
    const pContent = pMatch[1];
    let pText = '';
    const tRegex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
    let tMatch;
    while ((tMatch = tRegex.exec(pContent)) !== null) {
      pText += tMatch[1];
    }
    if (pText.trim().length > 0) {
      formattedText += pText + '\n\n';
    }
  }

  fs.writeFileSync(outPath, formattedText, 'utf8');
  console.log('Successfully extracted DOCX text to:', outPath);
} catch (err) {
  console.error('Error extracting text:', err);
}
