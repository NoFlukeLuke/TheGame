// Rewrites the tail of js/data/personal-dev.js (from `const PD_TREES`) in the editor's own
// format, so personal-dev-editor.html's COPY is byte-identical to the shipped file.
//   node tools/pd-export.js            rewrite from the file's own data (normalise)
//   node tools/pd-export.js block.txt  rewrite from a block the editor copied out
//   node tools/pd-export.js --check    exit 1 if the file is not in the editor's format
const fs = require('fs'), path = require('path');
const { pdeExport, pdeImport } = require('../js/pd-editor.js');
const file = path.join(__dirname, '../js/data/personal-dev.js');
const src = fs.readFileSync(file, 'utf8'), at = src.indexOf('\nconst PD_TREES') + 1;
const arg = process.argv[2];
const text = arg && arg !== '--check' ? fs.readFileSync(arg, 'utf8') : src.slice(at);
const out = src.slice(0, at) + pdeExport(pdeImport(text.slice(text.indexOf('\nconst PD_TREES') + 1)));
if (arg === '--check') { if (out !== src) { console.error('personal-dev.js is not in the editor format'); process.exit(1); } console.log('OK'); }
else { fs.writeFileSync(file, out); console.log('written'); }
