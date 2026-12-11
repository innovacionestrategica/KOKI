// Siluetas de ciudad para los fondos (se pintan con currentColor y baja opacidad).
export const citySVG = `<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="currentColor" d="M0 300V190h60v-40h50v70h40V120h70v60h30v-90h60v100h40v-70h80v130h30V140h50v-50h20v50h40v90h50V110h90v80h30v-60h60v110h40V160h70v-60h50v80h40v-40h60v90h50V150h40v150z"/><path fill="currentColor" opacity=".55" d="M0 300v-60h90v-30h70v50h60v-40h90v60h70v-50h80v40h60v-70h90v80h70v-40h80v50h60v-60h90v70h80v-30h90v80z"/></svg>`;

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
