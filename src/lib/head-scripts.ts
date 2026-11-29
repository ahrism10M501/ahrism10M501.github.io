// <head> 에 인라인으로 넣는 작은 스크립트들. 첫 화면이 그려지기 전에 돌아서 깜빡임을 막는다.
// 같은 규칙이 src/scripts/settings.ts (apply) 와 src/scripts/session.ts (부팅) 에 있다. 키를 바꾸면 같이 바꿀 것.
const KEY = "ahrism:settings";
const BOOT_FLAG = "ahrism:boot";
/** <head> 에 넣는 깜빡임 방지 스크립트 (위 apply 와 같은 규칙) */
export const APPLY_INLINE = `(()=>{try{var s=JSON.parse(localStorage.getItem("${KEY}")||"{}"),r=document.documentElement,
m=function(q){return window.matchMedia(q).matches},t=s.theme||"dark";
r.dataset.theme=t==="system"?(m("(prefers-color-scheme: dark)")?"dark":"light"):t;
r.dataset.accent=s.accent||"magenta";r.dataset.wallpaper=s.wallpaper||"graph";r.dataset.text=s.text||"m";
r.dataset.motion=s.motion==="reduced"||((s.motion||"system")==="system"&&m("(prefers-reduced-motion: reduce)"))?"reduced":"full";}catch(e){}})();`;

export const BOOT_INLINE = `try{if(sessionStorage.getItem("${BOOT_FLAG}"))document.documentElement.classList.add("booting")}catch(e){}`;
