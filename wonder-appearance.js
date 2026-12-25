// Shared navigation follows the saved Wonder palette. World activity artwork remains original.
import {getStyle} from './wonder-themes.js?v=3';
function syncAppearance(){try{document.documentElement.dataset.style=getStyle(window.localStorage)}catch{document.documentElement.dataset.style='cozy'}}
syncAppearance();
window.addEventListener('focus',syncAppearance);
window.addEventListener('storage',syncAppearance);
