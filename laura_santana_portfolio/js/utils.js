export function assetPath(path){return path?.startsWith('http')?path:new URL(`../${path||''}`,import.meta.url).href;}
export function getQueryParam(name){return new URLSearchParams(location.search).get(name);}
export function escapeHTML(value=''){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
export function observeReveals(){const items=document.querySelectorAll('.reveal');if(!('IntersectionObserver'in window)){items.forEach(el=>el.classList.add('is-visible'));return;}const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');io.unobserve(entry.target);}}),{threshold:.12});items.forEach(el=>io.observe(el));}
export function showError(container,message='No fue posible cargar el contenido. Intenta recargar la página.'){container.innerHTML=`<p class="empty-state" role="status">${escapeHTML(message)}</p>`;}
