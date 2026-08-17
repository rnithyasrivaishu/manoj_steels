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
    // Replace any string starting with inventory/ with the full URL
    // e.g. let url = 'inventory/bulk-orders/' -> 'https://refined-alone-causing.ngrok-free.dev/inventory/bulk-orders/'
    let updated = content.replace(/(['"`])inventory\//g, '$1https://refined-alone-causing.ngrok-free.dev/inventory/');
    if (content !== updated) {
      fs.writeFileSync(f, updated);
      count++;
      console.log('Updated string assignment: ' + f);
    }
  }
});
console.log('Total files updated: ' + count);
