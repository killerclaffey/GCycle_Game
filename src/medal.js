// a gold, silver or bronze medal; -1 is an empty ring
const MC=['#f4b740','#cfd3d6','#c98352'];
export const medal=(i,z=26)=>`<svg width="${z}" height="${z}" viewBox="0 0 40 40" aria-hidden="true">${i<0?'<circle cx="20" cy="20" r="17" fill="none" stroke="rgba(246,241,230,.45)" stroke-width="2"/>':`<circle cx="20" cy="20" r="18" fill="${MC[i]}"/><circle cx="20" cy="20" r="13.5" fill="none" stroke="#17191c" stroke-opacity=".45" stroke-width="1.6"/><path d="M20 10.5l2.7 6 6.5.6-4.9 4.3 1.5 6.4-5.8-3.4-5.8 3.4 1.5-6.4-4.9-4.3 6.5-.6z" fill="#17191c" fill-opacity=".72"/>`}</svg>`;
