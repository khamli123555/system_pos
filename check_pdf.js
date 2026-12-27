const fs = require('fs');
const pdfPath = 'c:/systme_pos/1778259658951.pdf';

try {
  const data = fs.readFileSync(pdfPath);
  const dataStr = data.toString('binary');

  // Let's search for "/Type/Pages" or "/Type /Pages"
  const regexPages = /\/Type\s*\/Pages/g;
  let match;
  while ((match = regexPages.exec(dataStr)) !== null) {
    const idx = match.index;
    const startObj = dataStr.lastIndexOf('obj', idx);
    const endObj = dataStr.indexOf('endobj', idx);
    console.log(`Found Pages type at index ${idx}:`);
    if (startObj !== -1 && endObj !== -1) {
      console.log(dataStr.substring(startObj - 10, endObj + 6));
    }
  }

  // Let's also look for "/Count" in any object
  const regexCount = /\/Count\s+(\d+)/g;
  while ((match = regexCount.exec(dataStr)) !== null) {
    const idx = match.index;
    const countVal = match[1];
    const startObj = dataStr.lastIndexOf('obj', idx);
    const endObj = dataStr.indexOf('endobj', idx);
    console.log(`Found /Count ${countVal} at index ${idx}:`);
    if (startObj !== -1 && endObj !== -1) {
      console.log(dataStr.substring(startObj - 10, endObj + 6));
    }
  }

} catch (err) {
  console.error('Error reading PDF:', err);
}
