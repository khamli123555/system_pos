const fs = require('fs');
const filePath = 'c:/systme_pos/rapport.typ';

try {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace "media/ with "/media/
  content = content.replace(/"media\//g, '"/media/');
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully prepended slash to image paths in rapport.typ!');
} catch (err) {
  console.error('Error processing file:', err);
}
