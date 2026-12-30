"use strict";(()=>{var T=t=>{if(typeof t!="string")return;let o=t.replace(/\s+/g," ").trim().slice(0,120);return o===""?void 0:o},j=(t,o)=>{if(!(typeof t!="string"||t.trim()===""))try{let e=new URL(t.trim(),o);return e.protocol==="https:"||e.protocol==="http:"?e.pathname.slice(0,200):void 0}catch{return}};function R(t,o){if(typeof t!="object"||t===null)return{};let e=t,n={},a=j(e.page,o),r=T(e.title),d=T(e.section);return a!==void 0&&(n.page=a),r!==void 0&&(n.title=r),d!==void 0&&(n.section=d),n}function _(t,o){if(typeof t!="string"||t.trim()==="")return null;try{let e=new URL(t.trim(),o);return e.protocol==="https:"||e.protocol==="http:"?e.href:null}catch{return null}}var F="/demo/";function N({script:t,windowConfig:o,baseUrl:e,version:n}){let a=s=>t?.dataset[s]??void 0,r=s=>a(s)??o?.[s],d=_(r("widgetUrl"),e);if(d===null&&t?.src){let s=_("widget.js",t.src);if(s!==null){let l=new URL(s);l.searchParams.set("v",n),d=l.href}}let h=_(r("demoUrl"),e)??new URL(F,e).href,u=t?.dataset.autoMount,b=u!==void 0?u!=="false":o?.autoMount!==!1;return{widgetUrl:d,demoUrl:h,autoMount:b}}var X="kora.v1",x="kora.ui",z="open",H=[{key:X,purpose:"Anonymous visitor and chat id"},{key:x,purpose:"Display choice: minimised, or open in a tour"}];function m(t,o={},...e){let n=document.createElement(t);for(let[a,r]of Object.entries(o))r===void 0||r===!1||n.setAttribute(a,r===!0?"":r);return n.append(...e),n}var P="http://www.w3.org/2000/svg";function E(t,o=20){let e=document.createElementNS(P,"svg");e.setAttribute("viewBox",t.box??"0 0 24 24"),e.setAttribute("width",String(o)),e.setAttribute("height",String(o)),e.setAttribute("aria-hidden","true"),e.setAttribute("focusable","false");let n=document.createElementNS(P,"path");return n.setAttribute("d",t.d),t.fill?n.setAttribute("fill","currentColor"):(n.setAttribute("fill","none"),n.setAttribute("stroke","currentColor"),n.setAttribute("stroke-width","2"),n.setAttribute("stroke-linecap","round"),n.setAttribute("stroke-linejoin","round")),e.append(n),e}function D(t,o){if("adoptedStyleSheets"in t&&typeof CSSStyleSheet=="function")try{let e=new CSSStyleSheet;e.replaceSync(o),t.adoptedStyleSheets=[...t.adoptedStyleSheets,e];return}catch{}t.append(m("style",{},o))}var k={askLabel:"Ask Kora",askHint:"about KEBS.AI",bookDemo:"Book a demo",opening:"Opening…",unavailable:"Kora is unavailable right now. You can still book a demo and our team will help.",retry:"Try again",minimize:"Minimize Kora",restore:"Show Kora"};var M={logo:{d:"M97.2 0L68.6 28.6L68.6 69.6A10 10 0 0 1 56.8 79.5L24.7 73.8L0 98.5L55.9 108.4A35.2 35.2 0 0 0 97.2 73.7ZM110.3 0L138.9 28.6L138.9 69.6A10 10 0 0 0 150.7 79.5L182.8 73.8L207.5 98.5L151.6 108.4A35.2 35.2 0 0 1 110.3 73.7ZM97.2 231.7L68.6 203.1L68.6 162.1A10 10 0 0 0 56.8 152.3L24.7 157.9L0 133.2L55.9 123.4A35.2 35.2 0 0 1 97.2 158ZM110.3 231.7L138.9 203.1L138.9 162.1A10 10 0 0 1 150.7 152.3L182.8 157.9L207.5 133.2L151.6 123.4A35.2 35.2 0 0 0 110.3 158Z",fill:!0,box:"0 0 207.5 231.7"},close:{d:"M6 6l12 12M18 6L6 18",fill:!1},minimize:{d:"M6 12h12",fill:!1},send:{d:"M12 19V5M5 12l7-7 7 7",fill:!1},stop:{d:"M7 7h10v10H7z",fill:!0}};function G(t,o,e,n=!1){let a=m("div",{class:"bar"});t.append(a);let r="idle",d=n,h=!1,u=null,b=()=>m("a",{class:"demo",href:o.demoUrl},k.bookDemo),s=i=>{d=i,l(),u?.focus(),e.onMinimize?.(i)},l=()=>{a.replaceChildren(),a.classList.toggle("failed",r==="failed");let i=d&&r==="idle";if(a.classList.toggle("min",i),i){let g=m("button",{class:"dot",type:"button","aria-label":k.restore},E(M.logo,20));g.addEventListener("click",()=>s(!1)),a.append(g),u=g;return}if(r==="failed"){let g=m("button",{class:"retry",type:"button"},k.retry);g.addEventListener("click",e.onOpen),a.append(m("p",{class:"msg",role:"status"},k.unavailable),g,b()),u=g;return}let p=m("button",{class:"ask",type:"button","aria-haspopup":"dialog","aria-disabled":r==="loading"?"true":void 0},E(M.logo,16),m("span",{},r==="loading"?k.opening:k.askLabel),...r==="loading"?[]:[m("span",{class:"hint"},k.askHint)]);p.addEventListener("click",()=>{r==="idle"&&e.onOpen()});let y=()=>{h||(h=!0,e.onIntent())};p.addEventListener("pointerenter",y),p.addEventListener("focus",y);let v=m("button",{class:"less",type:"button","aria-label":k.minimize},E(M.minimize,16));v.addEventListener("click",()=>s(!0)),a.append(p,b(),...r==="idle"?[v]:[]),u=p};return l(),{setMinimized(i){i!==d&&(d=i,l())},setState(i){if(i===r)return;let p=t.activeElement,y=!!p&&a.contains(p);r=i,l(),y&&u?.focus()},show(){a.hidden=!1},hide(){a.hidden=!0},focus(){u?.focus()}}}var W=`
  --kora-primary: #0d7a6e;
  --kora-primary-hover: #0a6158;
  --kora-primary-pressed: #0a4c45;
  --kora-tint: #eefaf8;
  --kora-tint-strong: #d3f2ed;
  --kora-ink: #14201f;
  --kora-muted: #4b5a58;
  --kora-surface: #ffffff;
  --kora-surface-alt: #f3f6f5;
  --kora-border: #d5e0de;
  --kora-focus: #0a4c45;
  --kora-danger: #b42318;
  --kora-font: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  --kora-shadow: 0 12px 40px rgba(8, 57, 53, 0.18), 0 2px 8px rgba(8, 57, 53, 0.1);
`;var V=`
  :host {
    all: initial;
    ${W}
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 2147483000;
    display: flex;
    justify-content: flex-end;
    align-items: flex-end;
    pointer-events: none;
    font-family: var(--kora-font);
    font-size: 14px;
    line-height: 1.4;
    color: var(--kora-ink);
  }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  button, a { font: inherit; }
  .bar {
    all: initial;
    box-sizing: border-box;
    font-family: var(--kora-font);
    font-size: 14px;
    line-height: 1.4;
    color: var(--kora-ink);
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 16px calc(16px + env(safe-area-inset-bottom, 0px));
    padding: 4px;
    background: var(--kora-surface);
    border: 1px solid var(--kora-border);
    border-radius: 999px;
    box-shadow: var(--kora-shadow);
  }
  .bar.min { padding: 0; border: 0; background: none; box-shadow: none; }
  .bar.failed {
    flex-wrap: wrap;
    max-width: min(560px, calc(100vw - 24px));
    padding: 12px 14px;
    border-radius: 16px;
  }
  .msg { margin: 0; flex: 1 1 240px; color: var(--kora-ink); }
  .ask, .retry, .demo {
    display: inline-flex;
    align-items: center;
    min-height: 38px;
    border: 0;
    border-radius: 999px;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    white-space: nowrap;
  }
  .ask { gap: 8px; padding: 0 14px 0 12px; background: var(--kora-primary); color: #fff; }
  .ask:hover, .retry:hover { background: var(--kora-primary-hover); }
  .ask:active, .retry:active { background: var(--kora-primary-pressed); }
  .ask[aria-disabled='true'] { cursor: progress; background: var(--kora-primary-hover); }
  .hint { font-weight: 400; }
  .retry { padding: 0 14px; background: var(--kora-primary); color: #fff; }
  .demo { padding: 0 14px; background: var(--kora-tint); color: var(--kora-primary-pressed); }
  .demo:hover { background: var(--kora-tint-strong); }
  .dot, .less { display: grid; place-items: center; border: 0; cursor: pointer; }
  .dot { width: 46px; height: 46px; border-radius: 50%; background: var(--kora-primary); color: #fff; box-shadow: var(--kora-shadow); }
  .dot:hover { background: var(--kora-primary-hover); }
  .less { width: 30px; height: 30px; border-radius: 50%; background: none; color: var(--kora-muted); }
  .less:hover { background: var(--kora-surface-alt); color: var(--kora-ink); }
  :focus-visible { outline: 2px solid var(--kora-focus); outline-offset: 2px; }
  @media (max-width: 480px) { .hint { display: none; } }
  @media (prefers-reduced-motion: no-preference) {
    .bar { animation: kora-in 0.18s ease-out; }
    @keyframes kora-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  }
`;var B="kora-root",Z=t=>import(t);function Y(t){let{win:o,doc:e,script:n,version:a}=t;if(o.Kora)return;let r=t.importModule??Z,d=N({script:n,windowConfig:o.KORA_CONFIG,baseUrl:e.baseURI,version:a,...t.buildApiUrl?{buildApiUrl:t.buildApiUrl}:{}}),h=n?.dataset.apiUrl??o.KORA_CONFIG?.apiUrl??t.buildApiUrl,u=R({page:o.location.pathname,title:e.title},e.baseURI),b=d.autoMount,s=null,l=null,i=null,p=null,y=0,v=c=>{if(y===0)return c;let f=new URL(c);return f.searchParams.set("retry",String(y)),f.href},g=()=>d.widgetUrl===null?Promise.reject(new Error("no widget URL")):(p??=r(v(d.widgetUrl)).catch(c=>{throw p=null,y+=1,c}),p),C=()=>{!i||!l||(i.close(),l.show(),l.focus())},w=async()=>{if(b=!0,e.readyState==="loading"){e.addEventListener("DOMContentLoaded",()=>{w()},{once:!0});return}O();let c=s,f=l,S=s?.shadowRoot;if(!(!c||!f||!S)){if(i){f.hide(),i.open();return}f.setState("loading");try{let L=await g();if(s!==c)return;i??=L.mount(S,{demoUrl:d.demoUrl,onClose:C,context:u,apiUrl:h}),f.setState("idle"),f.hide(),i.open()}catch{s===c&&f.setState("failed")}}};function O(){if(s||!e.body)return;let c=e.createElement(B),f=c.attachShadow({mode:"open"});D(f,V);let S=A=>{if(h)try{A?o.localStorage.setItem(x,"min"):o.localStorage.removeItem(x)}catch{}},L=!1,I=!1;try{let A=h&&o.localStorage.getItem(x);L=A==="min",I=A===z}catch{}l=G(f,d,{onOpen:()=>{w()},onIntent:()=>{g().catch(()=>{})},onMinimize:S},L),s=c,e.body.append(c),I&&w()}let K=()=>{i?.destroy(),i=null,s?.remove(),s=null,l=null},U=()=>{if(e.readyState==="loading"){e.addEventListener("DOMContentLoaded",U,{once:!0});return}b?O():K()};o.Kora={version:a,open:()=>{w()},close:C,mount:()=>{b=!0,U()},destroy:()=>{b=!1,K()},setContext:c=>{u=R(c,e.baseURI),i?.setContext(u)},storage:()=>h?H:[]},U()}Y({win:window,doc:document,script:document.currentScript instanceof HTMLScriptElement?document.currentScript:null,version:"0.1.0-b85dcd7277",buildApiUrl:""});})();
