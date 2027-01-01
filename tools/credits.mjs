import {readFileSync} from 'node:fs';

const read = file => readFileSync(file, 'utf8').trim().replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const section = (title,text) => `<details><summary>${title}</summary><pre>${text}</pre></details>`;

// The template stays in the head when the game replaces the body. No network or extra files at runtime.
export function credits() {
  const fonts = ['@fontsource/barlow','@fontsource/barlow-condensed','@fontsource-variable/bricolage-grotesque']
    .map(pkg=>read('node_modules/'+pkg+'/LICENSE').split('\n')[0]);
  return `<template id="notices"><dialog id="credits" aria-labelledby="credits-title">
    <header><h2 id="credits-title">Credits</h2>
      <span aria-hidden="true"><svg viewBox="0 0 40 32" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="currentColor" stroke-width="2"><circle cx="9" cy="24" r="6"/><circle cx="32" cy="24" r="6"/></g>
        <path stroke="#54c6b4" stroke-width="2" d="M9 24l7-9 4 9H9m11 0 7-9H16m16 9-6-12h4"/>
        <path fill="#f7b638" d="M10 8h10v8H9z"/><path stroke="#362405" d="m11 9 4 3 4-3"/>
        <path stroke="#ed6947" stroke-width="4" d="m17 15 5-6 4 5"/><path stroke="currentColor" stroke-width="2.5" d="m17 16 5 2-3 5"/>
        <circle cx="25" cy="7" r="5" fill="#ffe0a5"/><circle cx="27" cy="7" r="1" fill="#161824"/>
        <path fill="#ed6947" d="M19 6C19-2 29-2 30 4l4 1v1Z"/><path stroke="currentColor" d="M2 10h5m-3 4h2"/>
      </svg></span>
      <form method="dialog"><button autofocus>Close</button></form>
    </header>
    <article tabindex="0" aria-label="License notices">
      <h3>Grand Cyclissimo</h3><pre>${read('LICENSE')}</pre>
      ${section('Three.js · MIT',read('node_modules/three/LICENSE'))}
      ${section('Fonts · authors and alterations','Barlow, Barlow Condensed and Bricolage Grotesque · OFL-1.1\n'+[...new Set(fonts)].join('\n')+'\n\n'+read('assets/fonts/NOTICES.txt'))}
      ${section('SIL Open Font License 1.1',read('assets/fonts/OFL-1.1.txt'))}
      ${section('Apache License 2.0',read('assets/fonts/Apache-2.0.txt'))}
    </article>
  </dialog></template>`;
}
