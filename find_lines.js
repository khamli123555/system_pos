const fs = require('fs');
const content = fs.readFileSync('c:/systme_pos/rapport.typ', 'utf8');
const lines = content.split('\n');

const keywords = ['CFPMS', 'Tit Mellil', 'Casablanca-Settat', 'Oussama Rahmouni', 'QR Code', 'WebSocket', 'Reverb', 'Sanctum', 'ManarMobile', 'Manar Ultimate', 'LMS', 'Savoir', 'Interactif'];

console.log("Checking keywords in rapport.typ:");
lines.forEach((line, idx) => {
  keywords.forEach(kw => {
    if (line.includes(kw)) {
      console.log(`L${idx + 1}: [Found ${kw}] -> ${line.trim().substring(0, 100)}`);
    }
  });
});
