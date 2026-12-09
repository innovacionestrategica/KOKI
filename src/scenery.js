// Siluetas de ciudad para los fondos (se pintan con currentColor y baja opacidad).
export const citySVG = `<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="currentColor" d="M0 300V190h60v-40h50v70h40V120h70v60h30v-90h60v100h40v-70h80v130h30V140h50v-50h20v50h40v90h50V110h90v80h30v-60h60v110h40V160h70v-60h50v80h40v-40h60v90h50V150h40v150z"/><path fill="currentColor" opacity=".55" d="M0 300v-60h90v-30h70v50h60v-40h90v60h70v-50h80v40h60v-70h90v80h70v-40h80v50h60v-60h90v70h80v-30h90v80z"/></svg>`;

export const mission1Art = `<svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="320" height="120" fill="#cfe8f7"/><path d="M0 70h320v50H0z" fill="#d9d4cb"/><path d="M120 70h80l60 50H60z" fill="#62656b"/><path d="M158 74h4v10h-4zm-1 18h6v14h-6z" fill="#fff"/>
<rect x="8" y="26" width="46" height="44" fill="#d9715a"/><rect x="54" y="34" width="40" height="36" fill="#f2c14e"/><rect x="232" y="30" width="44" height="40" fill="#5fae7b"/><rect x="276" y="22" width="44" height="48" fill="#8fc1e3"/>
<path d="M16 36h10v12H16zm18 0h10v12H34zM62 44h10v10H62zm14 0h10v10H76zM240 40h10v12h-10zm18 0h10v12h-10zM284 32h10v12h-10zm18 0h10v12h-10z" fill="#3d5466"/>
<circle cx="102" cy="44" r="16" fill="#3f9a47"/><rect x="100" y="56" width="4" height="16" fill="#7a5233"/><circle cx="222" cy="46" r="14" fill="#4caf50"/><rect x="220" y="56" width="4" height="16" fill="#7a5233"/>
<ellipse cx="96" cy="104" rx="16" ry="4" fill="#231F20" opacity=".15"/><circle cx="96" cy="86" r="15" fill="#fff" stroke="#231F20" stroke-width="2.5"/><path d="M90 78l6-4 6 4-2 7h-8zM84 92l5-3M108 92l-5-3" fill="#1C4F9C"/><path d="M92 101v6M100 101v6" stroke="#1C4F9C" stroke-width="3" stroke-linecap="round"/>
<g transform="translate(232 94) rotate(80)"><rect x="-4" y="-12" width="8" height="22" rx="3" fill="#cfe8f7" stroke="#231F20" stroke-width="1.5"/><rect x="-2.5" y="-16" width="5" height="4" fill="#0162A9"/></g>
<path d="M196 86l7-12 7 12z" fill="#FCB429" stroke="#231F20" stroke-width="1.5"/><path d="M203 79v3" stroke="#231F20" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

export function binSVG(color, iconPath) {
  return `<svg class="b" viewBox="0 0 112 150" aria-hidden="true">
  <ellipse cx="56" cy="146" rx="44" ry="5" fill="#231F20" opacity=".18"/>
  <path d="M14 40h84l-7 98c-.3 4-3 7-7 7H28c-4 0-6.7-3-7-7z" fill="${color}"/>
  <path d="M70 40h28l-7 98c-.3 4-3 7-7 7H70z" fill="#231F20" opacity=".12"/>
  <path d="M20 46h8l-1 10h-8z" fill="#fff" opacity=".25"/>
  <g transform="translate(31 58) scale(2.1)" style="color:#fff">${iconPath}</g>
  <g class="lid"><rect x="6" y="24" width="100" height="20" rx="6" fill="${color}"/><rect x="6" y="24" width="100" height="20" rx="6" fill="#231F20" opacity=".2"/><rect x="30" y="29" width="52" height="8" rx="4" fill="#231F20" opacity=".55"/></g>
</svg>`;
}

export function mission2Art(colors, iconPath) {
  const bins = colors
    .map((c, i) => `<g transform="translate(${40 + i * 62} 22) scale(.52)">${binSVG(c, iconPath).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`)
    .join('');
  return `<svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="120" fill="#E1EBD9"/><path d="M0 104h320v16H0z" fill="#009244" opacity=".15"/>${bins}</svg>`;
}
