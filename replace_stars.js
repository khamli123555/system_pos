const fs = require('fs');
const filePath = 'c:/systme_pos/rapport.typ';

try {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 1. Replace all double asterisks with single asterisks
  content = content.replace(/\*\*/g, '*');
  
  // 2. Replace the unknown arrow symbol modifier "arrow.t.h" with "arrow.t.b" (top-bottom double-headed vertical arrow)
  content = content.replace(/arrow\.t\.h/g, 'arrow.t.b');
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated rapport.typ syntax!');
} catch (err) {
  console.error('Error processing file:', err);
}
