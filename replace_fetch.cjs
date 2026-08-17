const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walkDir(dirPath, callback);
    } else {
      callback(path.join(dir, f));
    }
  });
}

let count = 0;
walkDir('c:/Users/Nithyasri/E-COM/client/src', function (f) {
  if (f.endsWith('.js') || f.endsWith('.jsx')) {
    let content = fs.readFileSync(f, 'utf8');
    let updated = content.replace(/fetch\((['"`])inventory\//g, 'fetch($1https://refined-alone-causing.ngrok-free.dev/inventory/');
    if (content !== updated) {
      fs.writeFileSync(f, updated);
      count++;
      console.log('Updated fetch: ' + f);
    }
  }
});
console.log('Total files updated: ' + count);
