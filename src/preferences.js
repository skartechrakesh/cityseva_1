import messages from './messages.json';
import {useSyncExternalStore} from 'react';

const listeners = new Set();
function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function read(key) {
  try { return localStorage.getItem('cityseva.'+key); } catch { return null; }
}
const saved = read('language');
let settings = {
  lang: ['en','hi','te'].includes(saved) ? saved : 'en',
  dark: (read('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'
};
function apply() {
  document.documentElement.lang = settings.lang;
  document.documentElement.dataset.theme = settings.dark ? 'dark' : 'light';
}
apply();
function change(patch) {
  settings = {...settings,...patch};
  apply();
  try {
    localStorage.setItem('cityseva.language',settings.lang);
    localStorage.setItem('cityseva.theme',document.documentElement.dataset.theme);
  } catch { /* Settings still work for this page when storage is disabled. */ }
  listeners.forEach(fn=>fn());
}
export function usePreferences() {
  const {lang,dark} = useSyncExternalStore(subscribe,()=>settings);
  return {lang,dark,setLang:lang=>change({lang}),toggle:()=>change({dark:!dark}),
    tr:(en,te,hi)=>{
      if (lang==='en') return en;
      const index=lang==='te'?0:1;
      return [te,hi][index] ?? messages[en]?.[index] ?? en;
    }};
}
