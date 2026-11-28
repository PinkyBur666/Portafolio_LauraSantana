const DATA_BASE = new URL('../data/', import.meta.url);
async function readJSON(file){const response=await fetch(new URL(file,DATA_BASE));if(!response.ok)throw new Error(`No se pudo cargar ${file}: ${response.status}`);return response.json();}
export const getProfile=()=>readJSON('profile.json');
export const getProjects=()=>readJSON('projects.json');
export const getCaseStudies=()=>readJSON('case-studies.json');
export async function getCaseStudyById(id){const items=await getCaseStudies();return items.find(item=>String(item.id)===String(id))||null;}
export const getNavigation=()=>readJSON('navigation.json');
// Para conectar una API real, sustituye readJSON por fetch(API_BASE + endpoint).
// Mantén las mismas funciones públicas para no modificar los componentes UI.
