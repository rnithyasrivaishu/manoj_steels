const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      if (f !== 'node_modules' && f !== 'dist' && f !== '.git') {
        walkDir(dirPath, callback);
      }
    } else {
      callback(dirPath);
    }
  });
}

let count = 0;
const newBaseUrl = 'https://refined-alone-causing.ngrok-free.dev/';

walkDir('c:/Users/Nithyasri/E-COM/client/src', function (f) {
  if (f.endsWith('.js') || f.endsWith('.jsx')) {
    let content = fs.readFileSync(f, 'utf8');
    let original = content;

    // Fix the user's broken manual replacements (missing slash)
    content = content.replace(/https:\/\/untrumpeted-sallie-shallowly\.ngrok-free\.devinventory/g, newBaseUrl + '/inventory');

    // Replace all existing api.codingboss.in with the new ngrok URL
    content = content.replace(/https:\/\/api\.codingboss\.in/g, newBaseUrl);

    // Also, if they manually added ngrok url somewhere else, make sure it doesn't have trailing slashes before /inventory (optional, handled well enough above)

    if (original !== content) {
      fs.writeFileSync(f, content);
      count++;
      console.log('Updated URLs in: ' + f);
    }
  }
});
console.log('Total files updated: ' + count);
