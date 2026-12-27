const fs = require('fs');
const path = require('path');

const relsPath = 'c:/systme_pos/extracted_docx/word/_rels/document.xml.rels';
const xmlPath = 'c:/systme_pos/extracted_docx/word/document.xml';

try {
  const relsContent = fs.readFileSync(relsPath, 'utf8');
  const relMap = {};
  const relRegex = /Id="([^"]+)"[^>]*Target="([^"]+)"/g;
  let relMatch;
  while ((relMatch = relRegex.exec(relsContent)) !== null) {
    relMap[relMatch[1]] = relMatch[2];
  }

  const xmlContent = fs.readFileSync(xmlPath, 'utf8');
  const pRegex = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
  let pMatch;
  let pIndex = 0;
  
  let output = "Analyzing document structure for image placements...\n\n";

  while ((pMatch = pRegex.exec(xmlContent)) !== null) {
    pIndex++;
    const pContent = pMatch[1];
    
    let pText = '';
    const tRegex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
    let tMatch;
    while ((tMatch = tRegex.exec(pContent)) !== null) {
      pText += tMatch[1];
    }
    pText = pText.trim();

    let isHeading = false;
    let headingStyle = '';
    const styleMatch = /<w:pStyle\s+w:val="([^"]+)"/.exec(pContent);
    if (styleMatch) {
      isHeading = true;
      headingStyle = styleMatch[1];
    }

    const imgRegex = /(?:r:embed|r:id|embed|id)="([^"]+)"/g;
    let imgMatch;
    const foundImages = [];
    while ((imgMatch = imgRegex.exec(pContent)) !== null) {
      const rid = imgMatch[1];
      if (relMap[rid]) {
        foundImages.push(relMap[rid]);
      }
    }

    if (foundImages.length > 0) {
      output += `[P #${pIndex}] Text: "${pText.substring(0, 150)}"\n`;
      if (isHeading) {
        output += `  -> Style: ${headingStyle}\n`;
      }
      foundImages.forEach(img => {
        output += `  -> IMAGE: ${img}\n`;
      });
      output += "-".repeat(40) + "\n";
    } else if (isHeading && pText.length > 0) {
      if (headingStyle.toLowerCase().includes('heading') || headingStyle.includes('Titre')) {
        output += `[P #${pIndex}] Heading [${headingStyle}]: "${pText}"\n`;
        output += "-".repeat(40) + "\n";
      }
    }
  }
  
  fs.writeFileSync('c:/systme_pos/image_placements.txt', output, 'utf8');
  console.log("Saved image placements to image_placements.txt");
} catch (err) {
  console.error("Error running script:", err);
}
