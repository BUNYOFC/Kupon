// Turns the game's UXML into HTML and its USS into CSS. Used by the preview and by the web build.
const fs = require('fs'), path = require('path');
const { DOMParser } = require('@xmldom/xmldom');
const HK = path.join(__dirname, '../../client/Assets/HeroKingdom/Resources/HK');
const read = f => fs.readFileSync(path.join(HK, f), 'utf8');

const css = read('UI/Theme.uss')
  .replace(/-unity-font-definition:\s*url\("\.\.\/Fonts\/([\w-]+)\.ttf"\)/g, 'font-family: "$1"')
  .replace(/--font-title:\s*url\("\.\.\/Fonts\/([\w-]+)\.ttf"\)/, '--font-title: "$1"')
  .replace(/-unity-font-definition:\s*var/g, 'font-family: var')
  .replace(/-unity-text-align:\s*middle-center/g, 'text-align: center; align-content: center')
  .replace(/-unity-text-align:\s*middle-left/g, 'align-content: center')
  .replace(/-unity-background-image-tint-color/g, '--tint')
  .replace(/background-image:/g, '--image:')
  .replace(/url\("\.\.\//g, `url("http://hk/`)
  .replace(/:root/, ':root, body').replace(/transition-[\w-]+:[^;]+;/g, '');

function html(node, strings) {
  let out = '';
  for (const n of Array.from(node.childNodes)) {
    if (n.nodeType !== 1) continue;
    const a = k => n.getAttribute(k) || '';
    const tag = n.localName;
    if (tag === 'UXML') { out += html(n, strings); continue; }
    let text = a('text');
    if (text.startsWith('@')) { text = strings[text.slice(1)]; if (text === undefined) throw new Error('No text ' + a('text')); }
    const body = text.replace(/\{.*?\}/g, '') + html(n, strings) + (tag === 'TextField' ? '<div class="unity-text-field__input"></div>' : '');
    const image = tag === 'Label' ? '' : '<i class="bg"></i>';
    out += `<div id="${a('name')}" class="ve ${tag} ${a('class')}">${image}${body}</div>`;
  }
  return out;
}
const parse = (file, strings) => html(new DOMParser().parseFromString(read('UI/' + file + '.uxml'), 'text/xml'), strings);


module.exports = { HK, read, css, parse };
