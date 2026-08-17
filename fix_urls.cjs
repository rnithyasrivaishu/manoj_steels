const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walkDir(dirPath, callback);
    } else {
      callback(dirPath);
    }
  });
}

let count = 0;
walkDir('c:/Users/Nithyasri/E-COM/client/src', function (f) {
  if (f.endsWith('.js') || f.endsWith('.jsx')) {
    let content = fs.readFileSync(f, 'utf8');
    let original = content;

    // 1. Replace any remaining ngrok URLs globally
    content = content.replace(/https:\/\/guidance-glorifier-mango\.ngrok-free\.dev/g, 'https://refined-alone-causing.ngrok-free.dev/');

    // 2. Temporarily hide already correct inventory URLs
    content = content.replace(/https:\/\/api\.codingboss\.in\/inventory\//g, '__CORRECT_URL__');

    // 3. Replace any bare 'inventory/' or '/inventory/' inside quotes
    content = content.replace(/(['"`])\/?inventory\//g, '$1https://refined-alone-causing.ngrok-free.dev/inventory/');

    // 4. Replace any bare 'users/' or '/users/' if they are fetches? No, let's stick to inventory.

    // 5. Restore correct URLs
    content = content.replace(/__CORRECT_URL__/g, 'https://refined-alone-causing.ngrok-free.dev/inventory/');

    if (original !== content) {
      fs.writeFileSync(f, content);
      count++;
      console.log('Fixed URLs in: ' + f);
    }
  }
});
console.log('Total files updated: ' + count);
