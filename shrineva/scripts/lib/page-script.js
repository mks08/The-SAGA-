/** A small script of src/scripts/, made short, for writing into a page (scripts/prerender.js). Throws when the script has a mistake. */
const fs = require('fs');
const path = require('path');
const { transformSync } = require('esbuild');

const dir = path.join(__dirname, '../../src/scripts');
function script(name) {
  const code = fs.readFileSync(path.join(dir, name + '.js'), 'utf8');
  return transformSync(code, { minify: true, target: 'es2017', legalComments: 'none' }).code.trim().replace(/<\/script/gi, '<\\/script');
}
module.exports = { script };
