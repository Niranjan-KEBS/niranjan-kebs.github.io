function ue(r,t){if(typeof r!="string"||r.trim()==="")return null;try{let e=new URL(r.trim(),t);return e.protocol==="https:"||e.protocol==="http:"?e.href:null}catch{return null}}async function*We(r,t){let e=r.getReader(),o=new TextDecoder("utf-8"),i="",s=()=>{e.cancel().catch(()=>{})};t?.addEventListener("abort",s,{once:!0});try{for(;;){let{done:a,value:c}=await e.read();if(a)break;i+=o.decode(c,{stream:!0}).replace(/\r\n?/g,`
`);let h=i.indexOf(`

`);for(;h!==-1;){let u=i.slice(0,h);i=i.slice(h+2);let p=qe(u);p&&(yield p),h=i.indexOf(`

`)}}i+=o.decode();let n=qe(i);n&&(yield n)}finally{t?.removeEventListener("abort",s),e.releaseLock()}}function qe(r){let t=r.split(`
`).filter(e=>e.startsWith("data:")).map(e=>e.slice(5).replace(/^ /,"")).join(`
`);if(t==="")return null;try{let e=JSON.parse(t);return typeof e=="object"&&e!==null&&!Array.isArray(e)?e:null}catch{return null}}var U=class extends Error{constructor(e,o){super(`${e} ${o}`);this.status=e;this.code=o}},Ft=.8,Vt=()=>{let r=new Uint8Array(12);return crypto.getRandomValues(r),`t${btoa(String.fromCharCode(...r)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}`},Re=r=>({...r.page?{path:r.page}:{},...r.title?{title:r.title}:{},...r.section?{section:r.section}:{}});function Ge(r){let{store:t,botChallenge:e}=r,o=r.apiUrl.replace(/\/+$/,""),i=r.now??Date.now,s=r.fetchFn??((...d)=>fetch(...d)),n=null,a=0,c=t.read()?.visitorId??null,h=t.read()?.chatId??null,u,p=null,w={},g=async d=>{try{return await d.json()}catch{return{}}},v=async d=>{let k=await g(d);throw new U(d.status,k.error?.code??"ERROR")};function m(){clearTimeout(u);let d=Math.max(1e3,(a-i())*Ft);u=setTimeout(()=>{_().catch(()=>{})},d)}let T=d=>{n=String(d.token),a=Number(d.expiresAt),m()};async function H(d){w=d;let k=J=>s(`${o}/sessions`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...c?{visitorId:c}:{},...h?{chatId:h}:{},...J?{botToken:J}:{},context:Re(d)})}),b=c?void 0:await e?.(),A=await k(b);if(A.status===401&&e&&!b&&(b=await e(),b&&(A=await k(b))),!A.ok)return v(A);let P=(await g(A)).data??{};return T(P),c=String(P.visitorId),h=String(P.chatId),t.write({visitorId:c,chatId:h}),{visitorId:c,chatId:h,resumed:P.resumed===!0,messages:P.messages??[],pendingActions:P.pendingActions??[],demo:P.demo??null,memoryOffer:P.memory?.offer===!0?P.memory.summary??null:null}}function f(d=w){return p??=H(d).finally(()=>{p=null}),p}async function _(){if(c===null){await f();return}let d=await s(`${o}/token`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({visitorId:c})});if(d.status===401){await f();return}if(!d.ok)return v(d);T((await g(d)).data??{})}async function S(){return n===null||h===null?await f():i()>a-3e4&&await _(),n}async function y(d,k={}){let b=async()=>s(`${o}${d}`,{...k,headers:{...k.headers,authorization:`Bearer ${await S()}`}}),A=await b();return A.status===401&&(n=null,await _(),A=await b()),A}let E=async(d="")=>{if(await S(),h===null)throw new U(0,"NO_CHAT");return`/chats/${h}${d}`};async function*C(d,k){let b=await E("/turns"),A=JSON.stringify({text:d.text,clientTurnId:Vt(),context:Re(d.context)}),P=await y(b,{method:"POST",headers:{"content-type":"application/json"},body:A,signal:k});if(P.ok||await v(P),P.body===null)throw new U(P.status,"NO_BODY");let J=!1;for await(let I of We(P.body,k)){let B=I.type;B==="delta"&&typeof I.text=="string"?yield{type:"delta",text:I.text}:B==="status"?yield{type:"status",phase:String(I.phase)}:B==="sources"?yield{type:"sources",sources:I.sources??[]}:B==="actions"?yield{type:"actions",actions:I.actions??[]}:B==="chips"?yield{type:"chips",chips:I.chips??[]}:B==="done"?(J=!0,yield{type:"done",outcome:String(I.outcome),messageId:typeof I.messageId=="string"?I.messageId:void 0}):B==="error"&&(J=!0,yield{type:"error",code:String(I.code),message:String(I.message??"")})}!J&&!k.aborted&&(yield{type:"error",code:"STREAM_ENDED",message:""})}async function M(d){let k=await y(await E(d?`?after=${encodeURIComponent(d)}`:""));if(!k.ok)return v(k);let b=(await g(k)).data??{};return{messages:b.messages??[],pendingActions:b.pendingActions??[],voiceActive:b.voiceActive===!0}}async function G(d,k,b=!1){let A=await y(await E(`/actions/${encodeURIComponent(d)}`),{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({state:k}),keepalive:b});!A.ok&&A.status!==404&&await v(A)}async function L(d,k,b){let A=await y(await E(`/messages/${encodeURIComponent(d)}/feedback`),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b?{rating:k,reason:b}:{rating:k})});A.ok||await v(A)}async function R(){let d=await y(await E(),{method:"DELETE"});!d.ok&&d.status!==404&&await v(d),t.clear(),c=null,h=null,n=null,clearTimeout(u)}async function de(d){let k=d==="read"?{}:d==="clear"?{method:"DELETE"}:{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({answer:d})},b=await y(d==="read"||d==="clear"?"/memory":"/memory/consent",k);return b.ok?(await g(b)).data??{}:v(b)}function Rt(){t.clear(),c=null,h=null,n=null,clearTimeout(u)}let pe=async()=>{if(await S(),h===null)throw new U(0,"NO_CHAT");return h};async function It(d,k={}){let b=await y("/leads",{method:"POST",headers:{"content-type":"application/json"},keepalive:k.keepalive===!0,body:JSON.stringify({chatId:await pe(),fields:d,...k.confirmed?{confirmed:!0}:{}})});b.ok||await v(b)}async function Mt(){let d=await y("/leads/confirm",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chatId:await pe()})});return d.ok?((await g(d)).data??{}).confirmed===!0:v(d)}async function Ot(d,k){let b=await pe(),A=await y("/voice/sessions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chatId:b,sdp:d,context:Re(k)})});if(!A.ok)return v(A);let P=(await g(A)).data??{};return{voiceSessionId:String(P.voiceSessionId),sdp:String(P.sdp)}}async function Lt(d,k=!1){let b=await y(`/voice/sessions/${encodeURIComponent(d)}`,{method:"DELETE",keepalive:k});!b.ok&&b.status!==404&&await v(b)}let he=(d="")=>`/demo/sessions${d}`;async function Ut(d,k){let b={chatId:await pe(),actionId:d,reduced:k.reduced,dpr:k.dpr,...k.size==="theatre"?{size:"theatre"}:{}},A=await y(he(),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b)});return A.ok?(await g(A)).data??{}:v(A)}async function Dt(d){let k=await y(he(`/${encodeURIComponent(d)}/ticket`),{method:"POST"});return k.ok?String(((await g(k)).data??{}).ticket):v(k)}async function Ht(d,k){let b=await y(he(`/${encodeURIComponent(d)}/control`),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({command:k})});!b.ok&&b.status!==404&&await v(b)}async function Nt(d,k=!1){let b=await y(he(`/${encodeURIComponent(d)}`),{method:"DELETE",keepalive:k});!b.ok&&b.status!==404&&await v(b)}return{start:f,refresh:_,turn:C,chat:M,patchAction:G,rate:L,forget:R,memory:de,notYou:Rt,postLead:It,confirmLead:Mt,voiceStart:Ot,voiceEnd:Lt,destroy:()=>clearTimeout(u),authed:y,demoStart:Ut,demoTicket:Dt,demoControl:Ht,demoStop:Nt,streamUrl:()=>`${o.replace(/^http/,"ws")}/demo/stream`,get chatId(){return h},get apiUrl(){return o}}}function Je(r){return{async*reply(t,e){for await(let o of r.turn(t,e))yield o.type==="delta"?o.text:o}}}var Kt="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";var D=class extends Error{constructor(e){super(`bot check: ${e}`);this.reason=e}};function Bt(){let r=window;return r.turnstile?Promise.resolve(r.turnstile):new Promise((t,e)=>{let o=document.createElement("script"),i=n=>{o.remove(),e(new D(n))},s=setTimeout(()=>i("script_timeout"),15e3);o.src=Kt,o.async=!0,o.onload=()=>{clearTimeout(s),r.turnstile?t(r.turnstile):i("script_missing")},o.onerror=()=>{clearTimeout(s),i("script_blocked")},document.head.append(o)})}function Ze(r){let{box:t}=r,e=r.apiUrl.replace(/\/+$/,""),o=r.fetchFn??((...a)=>fetch(...a)),i=r.loadScript??Bt,s;async function n(){if(s!==void 0)return s;let a=await o(`${e}/config`);if(a.status===404)return null;if(!a.ok)throw new D("config");let c=(await a.json()).data?.botCheck;return s=c?.provider==="turnstile"&&c.siteKey?c.siteKey:null,s}return async()=>{let a=await n();if(a===null)return;let c=await i(),h=await t.open(),u;try{return await new Promise((p,w)=>{let g=setTimeout(()=>w(new D("timeout")),6e4),v=m=>{clearTimeout(g),w(m)};u=c.render(h,{sitekey:a,appearance:"interaction-only",size:"flexible",theme:"auto",callback:m=>{clearTimeout(g),p(m)},"before-interactive-callback":()=>t.interactive(),"error-callback":()=>v(new D("error")),"timeout-callback":()=>v(new D("interactive_timeout")),"expired-callback":()=>v(new D("expired"))})})}finally{if(u!==void 0)try{c.remove(u)}catch{}t.close()}}}var Qe={askLabel:"Ask Kora",askHint:"about KEBS.AI",bookDemo:"Book a demo",opening:"Opening…",unavailable:"Kora is unavailable right now. You can still book a demo and our team will help.",retry:"Try again",minimize:"Minimize Kora",restore:"Show Kora"};var l={...Qe,dialogLabel:"Kora, the KEBS.AI assistant",title:"Kora",badge:"AI assistant",close:"Close chat",greeting:"Hi, I'm Kora, an AI assistant for KEBS.AI. Ask me about the platform, or I can help you book a demo.",demoMode:"Demo mode: the Kora backend is not connected yet, so replies are placeholders.",composerLabel:"Message Kora",composerPlaceholder:"Ask about KEBS.AI…",send:"Send",stop:"Stop",noticeShort:"AI can make mistakes",notice:"Kora is an AI assistant and can make mistakes. Check important details with our team. Messages go to an AI service and are kept so we can improve answers; you can delete this chat at any time.",demoNotice:"Kora is an AI assistant and can make mistakes. Check important details with our team.",sourcesLabel:"Sources",talk:"Talk to Kora",voiceTitle:"Talk to Kora",voiceNotice:"Kora is an AI assistant. Your voice is sent to OpenAI so Kora can hear and answer you. A text transcript of the call is kept with this chat so our team can improve answers. The audio is not kept. You can end the call at any time.",voiceStart:"Start talking",voiceCancel:"Cancel",voiceConnecting:"Connecting…",voiceListening:"On a call. Kora can hear you.",mute:"Mute",unmute:"Unmute",endCall:"End call",onCall:"On a call: just speak, or end the call to type",voiceMic:"Kora could not use your microphone. Check your browser's permission, or type your question.",voiceConnect:"Kora could not start the call. You can type your question instead.",voiceLost:"The call ended. You can start it again, or type your question.",contactTeam:"Contact the team",leadNotice:"When you send the form, KEBS.AI also keeps these details with this chat so the team can follow up.",forget:"Delete this chat",forgetConfirm:"Delete this chat and its record?",forgetYes:"Delete",forgetNo:"Keep",forgotten:"This chat was deleted.",status:{searching:"Looking through the KEBS.AI site…",reading:"Reading the pages…",checking:"Checking the answer…"},busyTurn:"Kora is still answering your last message. Please wait a moment.",timeout:"That took too long. Please try again.",sessionFailed:"Kora could not connect. Please try again, or book a demo and our team will help.",challengeChecking:"Checking your browser…",challengeInteractive:"Please confirm you are a person to start chatting.",challengeFailed:"Kora could not check your browser. Please try again, or book a demo and our team will help.",visitorSaid:"You said:",koraSaid:"Kora said:",replying:"Kora is replying",stopped:"Stopped.",replyFailed:"I can't answer right now. Please book a demo and our team will help.",rateLabel:"Rate this answer",rateUp:"Helpful",rateDown:"Not helpful",reasonLabel:"What was wrong?",reasons:[["wrong","Wrong"],["unclear","Unclear"],["slow","Too slow"],["other","Other"]],thanks:"Thanks for the feedback.",demoFailed:"Kora could not start the tour right now. You can keep asking me questions.",chipsLabel:"Suggested questions",chips:["What does KEBS.AI do?","Tell me about timesheets","How do I book a demo?"],memoryLabel:"What Kora remembers",memoryWelcome:"Welcome back. Last time you looked at {topics}. Pick up there?",memoryYes:"Yes, pick up",memoryFresh:"Start fresh",memoryForgetMe:"Forget me",notYou:"Not you?",memoryOn:"Got it. Kora will pick up from there.",memoryOff:"Okay. Kora will not remember you.",memoryNone:"Kora keeps nothing about you yet.",memoryIsOff:"Memory is off. Kora keeps nothing.",memoryLooked:"You looked at",memoryStat:"Step: {stage}. Visits: {visits}.",memoryStage:{explored:"browsing",prefilled:"filled in the demo form",booked:"booked a demo"},memoryForgetThis:"Forget this",memoryTurnOff:"Turn memory off",memoryTurnOn:"Turn memory on"};var Xe="form.p-form",zt=4e3,et=r=>r.replace(/\s+/g," ").trim().toLowerCase(),ee=(r,t)=>r.replace(/\/+$/,"")===t.replace(/\/+$/,""),te=r=>typeof r=="string"&&/^\/(?!\/)[^\\\s]*$/.test(r)?r:null;function tt(r){let{backend:t,announce:e,note:o}=r,i=r.doc??document,s=r.loc??location,n=r.navigate??(f=>s.assign(f)),a=r.successPath??"/demo-thank-you/",c=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0,h=new Set,u=(f,_,S=!1)=>{h.has(f.id)||(h.add(f.id),t.patchAction(f.id,_,S).catch(()=>{}))};function p(f){let _=te(f.args.path);if(_===null)return"failed";if(!ee(s.pathname,_))return"wait";let S=et(String(f.args.section??"")),y=[...i.querySelectorAll("h1, h2, h3, h4")].find(C=>et(C.textContent??"")===S);if(!y)return"failed";y.scrollIntoView({block:"center",behavior:c()?"auto":"smooth"});let E={outline:y.style.outline,offset:y.style.outlineOffset};return y.style.outline="3px solid #0d7a6e",y.style.outlineOffset="4px",setTimeout(()=>{y.style.outline=E.outline,y.style.outlineOffset=E.offset},zt),e(`Marked the section "${(y.textContent??"").trim()}" on this page.`),"done"}function w(f){let _=te(f.args.path);if(_===null)return"failed";if(!ee(s.pathname,_))return"wait";let S=i.querySelector(Xe);if(!S)return"failed";let y=R=>{R.dispatchEvent(new Event("input",{bubbles:!0})),R.dispatchEvent(new Event("change",{bubbles:!0}))},E=f.args.role,C=S.querySelector('select[name="role"]'),M=C!==null&&(C.value===""||C.selectedIndex<=0);C&&M&&typeof E=="string"&&[...C.options].some(R=>R.value===E)&&(C.value=E,y(C));let G=Array.isArray(f.args.modules)?f.args.modules.map(String):[];for(let R of S.querySelectorAll('input[type="checkbox"][name="modules"]'))G.includes(R.value)&&!R.checked&&(R.checked=!0,y(R));let L=S.querySelector('textarea[name="notes"]');return L&&L.value.trim()===""&&typeof f.args.notes=="string"&&f.args.notes&&(L.value=f.args.notes.slice(0,500),y(L)),S.scrollIntoView({block:"start",behavior:c()?"auto":"smooth"}),e("The demo form is filled in. Please check it, add your details and send it."),o(l.leadNotice),r.afterPrefill?.(),"done"}let g=(f,_,S)=>{if(h.has(f.id))return;if(f.type==="offer_person"){let C=te(f.args.contactPath),M=te(f.args.demoPath);return r.offer?.([...C?[{title:l.contactTeam,path:C}]:[],...M?[{title:l.bookDemo,path:M}]:[]]),u(f,"done")}let y=te(f.args.path);if(y===null)return u(f,"failed");if(f.type==="show_page"){if(ee(s.pathname,y))return u(f,"done");_==="after-done"&&S.to===null&&(S.to=y,u(f,"done",!0));return}let E=f.type==="highlight_section"?p(f):w(f);if(E==="wait"){_==="after-done"&&S.to===null&&(S.to=y);return}return u(f,E)},v={run(f,_){let S={to:null};for(let y of f)g(y,_,S);S.to!==null&&n(new URL(S.to,s.href).href)}};function m(){let f=_=>{let S=_.target;if(!(S instanceof HTMLFormElement)||!S.matches(Xe))return;let y=new FormData(S);if(String(y.get("_honey")??"").trim()!=="")return;let E={name:String(y.get("name")??""),email:String(y.get("email")??""),company:String(y.get("company")??""),role:String(y.get("role")??""),modules:y.getAll("modules").map(String),notes:String(y.get("notes")??"")};if(E.name.trim()===""&&E.email.trim()==="")return;let C=!1,M=L=>{C||(C=!0,t.postLead(E,{confirmed:L,keepalive:!0}).catch(()=>{}))},G=globalThis.navigation;if(G){let L=setTimeout(()=>M(!1),3e3);G.addEventListener("navigate",R=>{let de=R.destination?.url;clearTimeout(L),M(typeof de=="string"&&ee(new URL(de,s.href).pathname,a))},{once:!0}),addEventListener("pagehide",()=>M(!1),{once:!0})}else M(!1)};return i.addEventListener("submit",f,!0),()=>i.removeEventListener("submit",f,!0)}async function T(){ee(s.pathname,a)&&await t.confirmLead().catch(()=>!1)}let H=m();return{...v,onSession:T,destroy:H}}function ot(r,t,e=()=>document.visibilityState==="visible"){let o=new Set;return{...r,run(i,s){let n=[];for(let a of i){if(a.type!=="start_demo"){n.push(a);continue}o.has(a.id)||!e()||(o.add(a.id),t(a))}return n.length?r.run(n,s):void 0}}}var me=globalThis,fe=me.ShadowRoot&&(me.ShadyCSS===void 0||me.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ie=Symbol(),it=new WeakMap,oe=class{constructor(t,e,o){if(this._$cssResult$=!0,o!==Ie)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(fe&&t===void 0){let o=e!==void 0&&e.length===1;o&&(t=it.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),o&&it.set(e,t))}return t}toString(){return this.cssText}},ge=r=>new oe(typeof r=="string"?r:r+"",void 0,Ie),Me=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((o,i,s)=>o+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[s+1],r[0]);return new oe(e,r,Ie)},rt=(r,t)=>{if(fe)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let o=document.createElement("style"),i=me.litNonce;i!==void 0&&o.setAttribute("nonce",i),o.textContent=e.cssText,r.appendChild(o)}},Oe=fe?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let o of t.cssRules)e+=o.cssText;return ge(e)})(r):r;var{is:jt,defineProperty:Yt,getOwnPropertyDescriptor:qt,getOwnPropertyNames:Wt,getOwnPropertySymbols:Gt,getPrototypeOf:Jt}=Object,ye=globalThis,st=ye.trustedTypes,Zt=st?st.emptyScript:"",Qt=ye.reactiveElementPolyfillSupport,ie=(r,t)=>r,Le={toAttribute(r,t){switch(t){case Boolean:r=r?Zt:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},at=(r,t)=>!jt(r,t),nt={attribute:!0,type:String,converter:Le,reflect:!1,useDefault:!1,hasChanged:at};Symbol.metadata??=Symbol("metadata"),ye.litPropertyMetadata??=new WeakMap;var N=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=nt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let o=Symbol(),i=this.getPropertyDescriptor(t,o,e);i!==void 0&&Yt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,o){let{get:i,set:s}=qt(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:i,set(n){let a=i?.call(this);s?.call(this,n),this.requestUpdate(t,a,o)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??nt}static _$Ei(){if(this.hasOwnProperty(ie("elementProperties")))return;let t=Jt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ie("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ie("properties"))){let e=this.properties,o=[...Wt(e),...Gt(e)];for(let i of o)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[o,i]of e)this.elementProperties.set(o,i)}this._$Eh=new Map;for(let[e,o]of this.elementProperties){let i=this._$Eu(e,o);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let o=new Set(t.flat(1/0).reverse());for(let i of o)e.unshift(Oe(i))}else t!==void 0&&e.push(Oe(t));return e}static _$Eu(t,e){let o=e.attribute;return o===!1?void 0:typeof o=="string"?o:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let o of e.keys())this.hasOwnProperty(o)&&(t.set(o,this[o]),delete this[o]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return rt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,o){this._$AK(t,o)}_$ET(t,e){let o=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,o);if(i!==void 0&&o.reflect===!0){let s=(o.converter?.toAttribute!==void 0?o.converter:Le).toAttribute(e,o.type);this._$Em=t,s==null?this.removeAttribute(i):this.setAttribute(i,s),this._$Em=null}}_$AK(t,e){let o=this.constructor,i=o._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let s=o.getPropertyOptions(i),n=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:Le;this._$Em=i;let a=n.fromAttribute(e,s.type);this[i]=a??this._$Ej?.get(i)??a,this._$Em=null}}requestUpdate(t,e,o,i=!1,s){if(t!==void 0){let n=this.constructor;if(i===!1&&(s=this[t]),o??=n.getPropertyOptions(t),!((o.hasChanged??at)(s,e)||o.useDefault&&o.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,o))))return;this.C(t,e,o)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:o,reflect:i,wrapped:s},n){o&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),s!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||o||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,s]of this._$Ep)this[i]=s;this._$Ep=void 0}let o=this.constructor.elementProperties;if(o.size>0)for(let[i,s]of o){let{wrapped:n}=s,a=this[i];n!==!0||this._$AL.has(i)||a===void 0||this.C(i,void 0,s,a)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(o=>o.hostUpdate?.()),this.update(e)):this._$EM()}catch(o){throw t=!1,this._$EM(),o}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};N.elementStyles=[],N.shadowRootOptions={mode:"open"},N[ie("elementProperties")]=new Map,N[ie("finalized")]=new Map,Qt?.({ReactiveElement:N}),(ye.reactiveElementVersions??=[]).push("2.1.2");var De=globalThis,lt=r=>r,ve=De.trustedTypes,ct=ve?ve.createPolicy("lit-html",{createHTML:r=>r}):void 0,He="$lit$",F=`lit$${Math.random().toFixed(9).slice(2)}$`,Ne="?"+F,Xt=`<${Ne}>`,Y=document,se=()=>Y.createComment(""),ne=r=>r===null||typeof r!="object"&&typeof r!="function",Fe=Array.isArray,ft=r=>Fe(r)||typeof r?.[Symbol.iterator]=="function",Ue=`[ 	
\f\r]`,re=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,dt=/-->/g,pt=/>/g,z=RegExp(`>|${Ue}(?:([^\\s"'>=/]+)(${Ue}*=${Ue}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ht=/'/g,ut=/"/g,gt=/^(?:script|style|textarea|title)$/i,Ve=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),$=Ve(1),Io=Ve(2),Mo=Ve(3),O=Symbol.for("lit-noChange"),x=Symbol.for("lit-nothing"),mt=new WeakMap,j=Y.createTreeWalker(Y,129);function yt(r,t){if(!Fe(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return ct!==void 0?ct.createHTML(t):t}var vt=(r,t)=>{let e=r.length-1,o=[],i,s=t===2?"<svg>":t===3?"<math>":"",n=re;for(let a=0;a<e;a++){let c=r[a],h,u,p=-1,w=0;for(;w<c.length&&(n.lastIndex=w,u=n.exec(c),u!==null);)w=n.lastIndex,n===re?u[1]==="!--"?n=dt:u[1]!==void 0?n=pt:u[2]!==void 0?(gt.test(u[2])&&(i=RegExp("</"+u[2],"g")),n=z):u[3]!==void 0&&(n=z):n===z?u[0]===">"?(n=i??re,p=-1):u[1]===void 0?p=-2:(p=n.lastIndex-u[2].length,h=u[1],n=u[3]===void 0?z:u[3]==='"'?ut:ht):n===ut||n===ht?n=z:n===dt||n===pt?n=re:(n=z,i=void 0);let g=n===z&&r[a+1].startsWith("/>")?" ":"";s+=n===re?c+Xt:p>=0?(o.push(h),c.slice(0,p)+He+c.slice(p)+F+g):c+F+(p===-2?a:g)}return[yt(r,s+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),o]},ae=class r{constructor({strings:t,_$litType$:e},o){let i;this.parts=[];let s=0,n=0,a=t.length-1,c=this.parts,[h,u]=vt(t,e);if(this.el=r.createElement(h,o),j.currentNode=this.el.content,e===2||e===3){let p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(i=j.nextNode())!==null&&c.length<a;){if(i.nodeType===1){if(i.hasAttributes())for(let p of i.getAttributeNames())if(p.endsWith(He)){let w=u[n++],g=i.getAttribute(p).split(F),v=/([.?@])?(.*)/.exec(w);c.push({type:1,index:s,name:v[2],strings:g,ctor:v[1]==="."?ke:v[1]==="?"?xe:v[1]==="@"?we:W}),i.removeAttribute(p)}else p.startsWith(F)&&(c.push({type:6,index:s}),i.removeAttribute(p));if(gt.test(i.tagName)){let p=i.textContent.split(F),w=p.length-1;if(w>0){i.textContent=ve?ve.emptyScript:"";for(let g=0;g<w;g++)i.append(p[g],se()),j.nextNode(),c.push({type:2,index:++s});i.append(p[w],se())}}}else if(i.nodeType===8)if(i.data===Ne)c.push({type:2,index:s});else{let p=-1;for(;(p=i.data.indexOf(F,p+1))!==-1;)c.push({type:7,index:s}),p+=F.length-1}s++}}static createElement(t,e){let o=Y.createElement("template");return o.innerHTML=t,o}};function q(r,t,e=r,o){if(t===O)return t;let i=o!==void 0?e._$Co?.[o]:e._$Cl,s=ne(t)?void 0:t._$litDirective$;return i?.constructor!==s&&(i?._$AO?.(!1),s===void 0?i=void 0:(i=new s(r),i._$AT(r,e,o)),o!==void 0?(e._$Co??=[])[o]=i:e._$Cl=i),i!==void 0&&(t=q(r,i._$AS(r,t.values),i,o)),t}var be=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:o}=this._$AD,i=(t?.creationScope??Y).importNode(e,!0);j.currentNode=i;let s=j.nextNode(),n=0,a=0,c=o[0];for(;c!==void 0;){if(n===c.index){let h;c.type===2?h=new Z(s,s.nextSibling,this,t):c.type===1?h=new c.ctor(s,c.name,c.strings,this,t):c.type===6&&(h=new $e(s,this,t)),this._$AV.push(h),c=o[++a]}n!==c?.index&&(s=j.nextNode(),n++)}return j.currentNode=Y,i}p(t){let e=0;for(let o of this._$AV)o!==void 0&&(o.strings!==void 0?(o._$AI(t,o,e),e+=o.strings.length-2):o._$AI(t[e])),e++}},Z=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,o,i){this.type=2,this._$AH=x,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=o,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=q(this,t,e),ne(t)?t===x||t==null||t===""?(this._$AH!==x&&this._$AR(),this._$AH=x):t!==this._$AH&&t!==O&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ft(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==x&&ne(this._$AH)?this._$AA.nextSibling.data=t:this.T(Y.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:o}=t,i=typeof o=="number"?this._$AC(t):(o.el===void 0&&(o.el=ae.createElement(yt(o.h,o.h[0]),this.options)),o);if(this._$AH?._$AD===i)this._$AH.p(e);else{let s=new be(i,this),n=s.u(this.options);s.p(e),this.T(n),this._$AH=s}}_$AC(t){let e=mt.get(t.strings);return e===void 0&&mt.set(t.strings,e=new ae(t)),e}k(t){Fe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,o,i=0;for(let s of t)i===e.length?e.push(o=new r(this.O(se()),this.O(se()),this,this.options)):o=e[i],o._$AI(s),i++;i<e.length&&(this._$AR(o&&o._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let o=lt(t).nextSibling;lt(t).remove(),t=o}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},W=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,o,i,s){this.type=1,this._$AH=x,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=s,o.length>2||o[0]!==""||o[1]!==""?(this._$AH=Array(o.length-1).fill(new String),this.strings=o):this._$AH=x}_$AI(t,e=this,o,i){let s=this.strings,n=!1;if(s===void 0)t=q(this,t,e,0),n=!ne(t)||t!==this._$AH&&t!==O,n&&(this._$AH=t);else{let a=t,c,h;for(t=s[0],c=0;c<s.length-1;c++)h=q(this,a[o+c],e,c),h===O&&(h=this._$AH[c]),n||=!ne(h)||h!==this._$AH[c],h===x?t=x:t!==x&&(t+=(h??"")+s[c+1]),this._$AH[c]=h}n&&!i&&this.j(t)}j(t){t===x?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},ke=class extends W{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===x?void 0:t}},xe=class extends W{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==x)}},we=class extends W{constructor(t,e,o,i,s){super(t,e,o,i,s),this.type=5}_$AI(t,e=this){if((t=q(this,t,e,0)??x)===O)return;let o=this._$AH,i=t===x&&o!==x||t.capture!==o.capture||t.once!==o.once||t.passive!==o.passive,s=t!==x&&(o===x||i);i&&this.element.removeEventListener(this.name,this,o),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},$e=class{constructor(t,e,o){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=o}get _$AU(){return this._$AM._$AU}_$AI(t){q(this,t)}},bt={M:He,P:F,A:Ne,C:1,L:vt,R:be,D:ft,V:q,I:Z,H:W,N:xe,U:we,B:ke,F:$e},eo=De.litHtmlPolyfillSupport;eo?.(ae,Z),(De.litHtmlVersions??=[]).push("3.3.3");var kt=(r,t,e)=>{let o=e?.renderBefore??t,i=o._$litPart$;if(i===void 0){let s=e?.renderBefore??null;o._$litPart$=i=new Z(t.insertBefore(se(),s),s,void 0,e??{})}return i._$AI(r),i};var Ke=globalThis,V=class extends N{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=kt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return O}};V._$litElement$=!0,V.finalized=!0,Ke.litElementHydrateSupport?.({LitElement:V});var to=Ke.litElementPolyfillSupport;to?.({LitElement:V});(Ke.litElementVersions??=[]).push("4.2.2");var Se={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ae=r=>(...t)=>({_$litDirective$:r,values:t}),Q=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,o){this._$Ct=t,this._$AM=e,this._$Ci=o}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var Be=Ae(class extends Q{constructor(r){if(super(r),r.type!==Se.ATTRIBUTE||r.name!=="class"||r.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(r){return" "+Object.keys(r).filter(t=>r[t]).join(" ")+" "}update(r,[t]){if(this.st===void 0){this.st=new Set,r.strings!==void 0&&(this.nt=new Set(r.strings.join(" ").split(/\s/).filter(o=>o!=="")));for(let o in t)t[o]&&!this.nt?.has(o)&&this.st.add(o);return this.render(t)}let e=r.element.classList;for(let o of this.st)o in t||(e.remove(o),this.st.delete(o));for(let o in t){let i=!!t[o];i===this.st.has(o)||this.nt?.has(o)||(i?(e.add(o),this.st.add(o)):(e.remove(o),this.st.delete(o)))}return O}});var{I:oo}=bt,xt=r=>r;var wt=()=>document.createComment(""),X=(r,t,e)=>{let o=r._$AA.parentNode,i=t===void 0?r._$AB:t._$AA;if(e===void 0){let s=o.insertBefore(wt(),i),n=o.insertBefore(wt(),i);e=new oo(s,n,r,r.options)}else{let s=e._$AB.nextSibling,n=e._$AM,a=n!==r;if(a){let c;e._$AQ?.(r),e._$AM=r,e._$AP!==void 0&&(c=r._$AU)!==n._$AU&&e._$AP(c)}if(s!==i||a){let c=e._$AA;for(;c!==s;){let h=xt(c).nextSibling;xt(o).insertBefore(c,i),c=h}}}return e},K=(r,t,e=r)=>(r._$AI(t,e),r),io={},$t=(r,t=io)=>r._$AH=t,St=r=>r._$AH,_e=r=>{r._$AR(),r._$AA.remove()};var At=(r,t,e)=>{let o=new Map;for(let i=t;i<=e;i++)o.set(r[i],i);return o},_t=Ae(class extends Q{constructor(r){if(super(r),r.type!==Se.CHILD)throw Error("repeat() can only be used in text expressions")}dt(r,t,e){let o;e===void 0?e=t:t!==void 0&&(o=t);let i=[],s=[],n=0;for(let a of r)i[n]=o?o(a,n):n,s[n]=e(a,n),n++;return{values:s,keys:i}}render(r,t,e){return this.dt(r,t,e).values}update(r,[t,e,o]){let i=St(r),{values:s,keys:n}=this.dt(t,e,o);if(!Array.isArray(i))return this.ut=n,s;let a=this.ut??=[],c=[],h,u,p=0,w=i.length-1,g=0,v=s.length-1;for(;p<=w&&g<=v;)if(i[p]===null)p++;else if(i[w]===null)w--;else if(a[p]===n[g])c[g]=K(i[p],s[g]),p++,g++;else if(a[w]===n[v])c[v]=K(i[w],s[v]),w--,v--;else if(a[p]===n[v])c[v]=K(i[p],s[v]),X(r,c[v+1],i[p]),p++,v--;else if(a[w]===n[g])c[g]=K(i[w],s[g]),X(r,i[p],i[w]),w--,g++;else if(h===void 0&&(h=At(n,g,v),u=At(a,p,w)),h.has(a[p]))if(h.has(a[w])){let m=u.get(n[g]),T=m!==void 0?i[m]:null;if(T===null){let H=X(r,i[p]);K(H,s[g]),c[g]=H}else c[g]=K(T,s[g]),X(r,i[p],T),i[m]=null;g++}else _e(i[w]),w--;else _e(i[p]),p++;for(;g<=v;){let m=X(r,c[v+1]);K(m,s[g]),c[g++]=m}for(;p<=w;){let m=i[p++];m!==null&&_e(m)}return this.ut=n,$t(r,c),O}});var le={logo:{d:"M97.2 0L68.6 28.6L68.6 69.6A10 10 0 0 1 56.8 79.5L24.7 73.8L0 98.5L55.9 108.4A35.2 35.2 0 0 0 97.2 73.7ZM110.3 0L138.9 28.6L138.9 69.6A10 10 0 0 0 150.7 79.5L182.8 73.8L207.5 98.5L151.6 108.4A35.2 35.2 0 0 1 110.3 73.7ZM97.2 231.7L68.6 203.1L68.6 162.1A10 10 0 0 0 56.8 152.3L24.7 157.9L0 133.2L55.9 123.4A35.2 35.2 0 0 1 97.2 158ZM110.3 231.7L138.9 203.1L138.9 162.1A10 10 0 0 1 150.7 152.3L182.8 157.9L207.5 133.2L151.6 123.4A35.2 35.2 0 0 0 110.3 158Z",fill:!0,box:"0 0 207.5 231.7"},close:{d:"M6 6l12 12M18 6L6 18",fill:!1},minimize:{d:"M6 12h12",fill:!1},send:{d:"M12 19V5M5 12l7-7 7 7",fill:!1},stop:{d:"M7 7h10v10H7z",fill:!0}};var Te="kora.v1",Ee="kora.ui",ze="open";var ro=/\b(demo|book|trial)\b/i,so="You can book a demo any time with the Book a demo button at the top of this panel. (This is a placeholder reply: the Kora backend is not connected yet.)",no="Thanks for your question. This is a placeholder reply: the Kora backend is not connected yet, so I can't answer questions about KEBS.AI. You can book a demo with the button above and our team will help.",ao=(r,t)=>new Promise(e=>{if(r<=0||t.aborted)return e();let o=setTimeout(e,r);t.addEventListener("abort",()=>{clearTimeout(o),e()},{once:!0})});function je(r={}){let t=r.delayMs??30;return{async*reply(e,o){let s=(ro.test(e.text)?so:no).split(" ");for(let[n,a]of s.entries()){if(await ao(t,o),o.aborted)return;yield n===0?a:` ${a}`}}}}var Ye=()=>typeof RTCPeerConnection<"u"&&typeof navigator<"u"&&typeof navigator.mediaDevices?.getUserMedia=="function",lo=(r,t)=>new Promise(e=>{if(r.iceGatheringState==="complete")return e();let o=()=>{r.removeEventListener("icegatheringstatechange",i),clearTimeout(s),e()},i=()=>{r.iceGatheringState==="complete"&&o()},s=setTimeout(o,t);r.addEventListener("icegatheringstatechange",i)});function Tt(r){let{backend:t,audio:e,onState:o}=r,i=null,s=null,n=null,a="idle",c,h=(m,T)=>{a=m,o(m,T)},u=()=>{clearTimeout(c),document.removeEventListener("visibilitychange",p),s?.getTracks().forEach(m=>m.stop()),s=null,e.srcObject=null,i&&(i.onconnectionstatechange=null,i.close()),i=null};function p(){clearTimeout(c);let m=document.visibilityState==="hidden";s?.getAudioTracks().forEach(T=>{T.enabled=!m}),m&&(c=setTimeout(()=>{g()},12e4))}async function w(){if(!(a!=="idle"&&a!=="failed")){h("connecting");try{s=await navigator.mediaDevices.getUserMedia({audio:!0})}catch{return u(),h("failed","mic")}try{let m=new RTCPeerConnection;i=m,m.ontrack=f=>{e.srcObject=f.streams[0]??new MediaStream([f.track]),e.play().catch(()=>{})};for(let f of s.getTracks())m.addTrack(f,s);m.createDataChannel("oai-events"),await m.setLocalDescription(await m.createOffer()),await lo(m,2500);let T=m.localDescription?.sdp;if(!T)throw new Error("no offer");let H=await t.voiceStart(T,r.context());n=H.voiceSessionId,await m.setRemoteDescription({type:"answer",sdp:H.sdp}),await new Promise((f,_)=>{let S=setTimeout(()=>_(new Error("timeout")),12e3);m.onconnectionstatechange=()=>{m.connectionState==="connected"&&(clearTimeout(S),f()),m.connectionState==="failed"&&(clearTimeout(S),_(new Error("failed")))},m.connectionState==="connected"&&(clearTimeout(S),f())}),m.onconnectionstatechange=()=>{(m.connectionState==="failed"||m.connectionState==="closed")&&g("lost")},document.addEventListener("visibilitychange",p),h("live")}catch{let m=n;n=null,u(),m&&t.voiceEnd(m).catch(()=>{}),h("failed","connect")}}}async function g(m){if(a==="idle")return;let T=n;n=null,u(),h(m==="lost"?"failed":"idle",m),T&&await t.voiceEnd(T,!0).catch(()=>{})}return{start:w,end:g,setMuted:m=>s?.getAudioTracks().forEach(T=>{T.enabled=!m}),get state(){return a},destroy:()=>{g()}}}var Et=`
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
`;var Pt=Me`
  :host {
    all: initial;
    ${ge(Et)}
    display: none;
    pointer-events: auto;
    font-family: var(--kora-font);
    font-size: 14px;
    line-height: 1.45;
    color: var(--kora-ink);
  }
  :host([open]) {
    display: block;
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  button,
  a,
  textarea {
    font: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--kora-focus);
    outline-offset: 2px;
  }

  /* Reset on the container inside the shadow tree, not on :host: a page rule such as "* { font-family: x !important }"
     reaches the host element and beats :host, but it cannot reach this. */
  .panel {
    all: initial;
    box-sizing: border-box;
    font-family: var(--kora-font);
    font-size: 14px;
    line-height: 1.45;
    color: var(--kora-ink);
  }
  .panel {
    display: flex;
    flex-direction: column;
    width: min(380px, calc(100vw - 32px));
    max-height: min(560px, calc(100dvh - 32px));
    margin: 0 16px calc(16px + env(safe-area-inset-bottom, 0px));
    overflow: hidden;
    background: var(--kora-surface);
    border: 1px solid var(--kora-border);
    border-radius: 16px;
    box-shadow: var(--kora-shadow);
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 8px 8px 14px;
    border-bottom: 1px solid var(--kora-border);
  }
  .title {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .logo {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    flex: none;
    border-radius: 50%;
    background: var(--kora-primary);
    color: #fff;
  }
  h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
  }
  .badge {
    padding: 1px 7px;
    border-radius: 999px;
    background: var(--kora-tint);
    color: var(--kora-primary-pressed);
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .demo {
    display: inline-flex;
    align-items: center;
    min-height: 34px;
    padding: 0 12px;
    border-radius: 999px;
    background: var(--kora-primary);
    color: #fff;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
  }
  .demo:hover {
    background: var(--kora-primary-hover);
  }
  .demo:active {
    background: var(--kora-primary-pressed);
  }
  .icon-button {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--kora-muted);
    cursor: pointer;
  }
  .icon-button:hover {
    background: var(--kora-surface-alt);
    color: var(--kora-ink);
  }

  .banner,
  .challenge {
    margin: 0;
    padding: 8px 16px;
    background: var(--kora-surface-alt);
    border-bottom: 1px solid var(--kora-border);
    color: var(--kora-muted);
    font-size: 13px;
  }
  .challenge p {
    margin: 0;
  }
  .challenge-box.seen {
    margin-top: 8px;
  }

  .log {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .message {
    max-width: 88%;
    padding: 8px 12px;
    border-radius: 16px;
    overflow-wrap: anywhere;
  }
  .text {
    white-space: pre-wrap;
  }
  .message.kora {
    align-self: flex-start;
    border-bottom-left-radius: 4px;
    background: var(--kora-surface-alt);
  }
  .message.visitor {
    align-self: flex-end;
    border-bottom-right-radius: 4px;
    background: var(--kora-primary);
    color: #fff;
  }
  .message.failed {
    border: 1px solid var(--kora-danger);
    background: var(--kora-surface);
    color: var(--kora-danger);
  }
  .dots {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    height: 1.2em;
  }
  .dots i {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--kora-muted);
  }
  @media (prefers-reduced-motion: no-preference) {
    .dots i {
      animation: kora-pulse 1.1s ease-in-out infinite;
    }
    .dots i:nth-child(2) {
      animation-delay: 0.15s;
    }
    .dots i:nth-child(3) {
      animation-delay: 0.3s;
    }
    @keyframes kora-pulse {
      0%,
      80%,
      100% {
        opacity: 0.3;
      }
      40% {
        opacity: 1;
      }
    }
    .panel {
      animation: kora-rise 0.18s ease-out;
    }
    @keyframes kora-rise {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .chip {
    padding: 5px 12px;
    border: 1px solid var(--kora-border);
    border-radius: 999px;
    background: var(--kora-surface);
    color: var(--kora-primary-pressed);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }
  .chip:hover {
    background: var(--kora-tint);
    border-color: var(--kora-primary);
  }

  form {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    padding: 10px 12px 4px;
    border-top: 1px solid var(--kora-border);
  }
  textarea {
    flex: 1 1 auto;
    min-height: 38px;
    max-height: 120px;
    padding: 8px 12px;
    border: 1px solid var(--kora-border);
    border-radius: 19px;
    background: var(--kora-surface);
    color: var(--kora-ink);
    resize: none;
  }
  textarea::placeholder {
    color: var(--kora-muted);
  }
  .mic {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    flex: none;
    border: 1px solid var(--kora-border);
    border-radius: 50%;
    background: var(--kora-surface);
    color: var(--kora-primary-pressed);
    cursor: pointer;
  }
  .mic:hover {
    background: var(--kora-tint);
  }
  .voice-notice,
  .memory {
    margin: 0 16px;
    padding: 12px 14px;
    border: 1px solid var(--kora-border);
    border-radius: 12px;
    background: var(--kora-surface-alt);
    font-size: 13px;
  }
  .voice-notice p,
  .memory p {
    margin: 0 0 8px;
  }
  .voice-notice .primary,
  .memory .primary {
    padding: 8px 14px;
    border: 0;
    border-radius: 999px;
    background: var(--kora-primary);
    color: #fff;
    font-weight: 600;
    cursor: pointer;
  }
  .voice-bar {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    padding: 8px 16px;
    background: var(--kora-tint);
    border-top: 1px solid var(--kora-border);
    color: var(--kora-primary-pressed);
    font-size: 13px;
  }
  .voice-bar.error {
    color: var(--kora-danger);
    background: var(--kora-surface-alt);
  }
  .voice-bar .end {
    margin-left: auto;
    font-weight: 600;
  }
  .live-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--kora-primary);
  }
  @media (prefers-reduced-motion: no-preference) {
    .live-dot {
      animation: kora-pulse 1.4s ease-in-out infinite;
    }
    @keyframes kora-pulse {
      50% {
        opacity: 0.35;
      }
    }
  }
  .send {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    flex: none;
    border: 0;
    border-radius: 50%;
    background: var(--kora-primary);
    color: #fff;
    cursor: pointer;
  }
  .send:hover:not(:disabled) {
    background: var(--kora-primary-hover);
  }
  .send:disabled {
    background: var(--kora-border);
    color: var(--kora-muted);
    cursor: not-allowed;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 8px;
    padding: 0 12px 6px;
  }
  .foot-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0 6px;
  }
  .notice {
    flex: 1 1 100%;
    order: 3;
    margin: 2px 0 4px;
    padding: 8px 10px;
    border-radius: 8px;
    background: var(--kora-surface-alt);
    color: var(--kora-muted);
    font-size: 12px;
  }
  .notice[hidden] {
    display: none;
  }
  .confirm {
    margin: 0;
    color: var(--kora-ink);
    font-size: 12px;
  }
  .link {
    padding: 2px 2px;
    border: 0;
    background: none;
    color: var(--kora-primary-pressed);
    font-size: 11.5px;
    text-decoration: underline;
    cursor: pointer;
  }
  .banner.error {
    color: var(--kora-danger);
  }
  .status {
    margin-right: 8px;
    color: var(--kora-muted);
    font-size: 13px;
  }
  .sources {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 10px 0 0;
    padding: 0;
    list-style: none;
  }
  .sources a {
    display: inline-block;
    padding: 3px 10px;
    border: 1px solid var(--kora-border);
    border-radius: 999px;
    background: var(--kora-surface);
    color: var(--kora-primary-pressed);
    font-size: 12px;
    font-weight: 500;
    text-decoration: none;
  }
  .sources a:hover {
    background: var(--kora-tint);
  }
  .rate {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 8px 0 0;
  }
  .rate button {
    padding: 2px 10px;
    border: 1px solid var(--kora-border);
    border-radius: 999px;
    background: var(--kora-surface);
    color: var(--kora-muted);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
  }
  .rate button[aria-pressed='true'] {
    border-color: var(--kora-primary-pressed);
    color: var(--kora-primary-pressed);
    font-weight: 600;
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  /* While a tour is on, the pane takes the top of the panel, so the panel grows to leave the chat room under it. */
  .panel.touring {
    max-height: min(700px, calc(100dvh - 32px));
  }
  .panel.touring .log {
    min-height: 96px;
  }
  /* The theatre size (a wide desktop): the panel is as wide as the tour's picture (640 px and the 1 px borders), and tall enough for it, its caption and buttons and some chat. */
  .panel.theatre {
    width: min(642px, calc(100vw - 32px));
  }
  .panel.touring.theatre {
    max-height: min(780px, calc(100dvh - 32px));
  }
  @media (max-width: 640px) {
    .panel.touring {
      max-height: calc(100dvh - 16px);
    }
    .panel {
      width: 100vw;
      max-height: min(85dvh, calc(100dvh - 16px));
      margin: 0;
      padding-bottom: env(safe-area-inset-bottom, 0px);
      border-radius: 16px 16px 0 0;
      border-bottom: 0;
    }
    .message {
      max-width: 92%;
    }
  }
`;var Pe="kora-widget",co=48,po="(min-width: 1100px) and (min-height: 760px)",ho={d:"M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM19 11a7 7 0 0 1-14 0M12 18v3",fill:!1},ce=(r,t=20)=>$`<svg viewBox=${r.box??"0 0 24 24"} width=${t} height=${t} aria-hidden="true" focusable="false">
    <path
      d=${r.d}
      fill=${r.fill?"currentColor":"none"}
      stroke=${r.fill?"none":"currentColor"}
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    ></path>
  </svg>`;function uo(r,t=document.baseURI){let e=r.path;if(typeof e!="string"||!e.startsWith("/")||e.startsWith("//")||e.includes("\\"))return null;try{let o=new URL(e,t);return o.origin===new URL(t).origin?o.href:null}catch{return null}}var Ce=class extends V{constructor(){super();this.responder=je();this.backend=null;this.actions=null;this.onClose=()=>{};this.context={};this.voice=null;this.demo=null;this.nextId=1;this.controller=null;this.stickToBottom=!0;this.sessionStarted=!1;this.onVisible=()=>{document.visibilityState==="visible"&&this.syncFromServer()};this.onVoiceState=(e,o)=>{this.voiceState=e,this.voiceFailure=o??"",this.demo?.setVoice(e==="live"||e==="connecting"),clearInterval(this.poll),e==="live"?(this.announcement=l.voiceListening,this.poll=setInterval(()=>{this.syncFromServer()},2e3)):(e==="idle"||e==="failed")&&(this.muted=!1,this.syncFromServer())};this.open=!1,this.demoUrl="/demo/",this.demoMode=!0,this.messages=[{id:0,role:"kora",text:l.greeting}],this.draft="",this.busy=!1,this.announcement="",this.chips=null,this.status="",this.sessionFailed=!1,this.challenge="off",this.challengeFailed=!1,this.confirmingDelete=!1,this.noticeOpen=!1,this.voiceState="idle",this.voiceFailure="",this.consenting=!1,this.muted=!1,this.memoryOffer=null,this.memoryPanel=null,this.demoActive=!1,this.demoSize="panel"}static{this.properties={open:{type:Boolean,reflect:!0},demoUrl:{type:String},demoMode:{type:Boolean},messages:{state:!0},draft:{state:!0},busy:{state:!0},announcement:{state:!0},chips:{state:!0},status:{state:!0},sessionFailed:{state:!0},challenge:{state:!0},challengeFailed:{state:!0},confirmingDelete:{state:!0},noticeOpen:{state:!0},voiceState:{state:!0},voiceFailure:{state:!0},consenting:{state:!0},muted:{state:!0},memoryOffer:{state:!0},memoryPanel:{state:!0},demoActive:{state:!0},demoSize:{state:!0}}}static{this.styles=Pt}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this.onVisible)}disconnectedCallback(){document.removeEventListener("visibilitychange",this.onVisible),clearInterval(this.poll),this.voice?.destroy(),this.controller?.abort(),this.demo?.destroy(),this.backend?.destroy(),this.actions?.destroy?.(),super.disconnectedCallback()}async focusComposer(){await this.updateComplete,this.renderRoot.querySelector("textarea")?.focus()}updated(e){e.has("open")&&this.open&&(this.focusComposer(),this.startSession());let o=this.renderRoot.querySelector(".log");o&&(e.has("messages")||e.has("chips"))&&this.stickToBottom&&(o.scrollTop=o.scrollHeight);let i=this.renderRoot.querySelector("textarea");i&&(i.style.height="auto",i.style.height=`${Math.min(i.scrollHeight,140)}px`)}fromServer(e){return{id:this.nextId++,serverId:e.id,role:e.role==="user"?"visitor":"kora",text:e.text,sources:e.sources,outcome:e.outcome,rating:e.rating,reasoned:e.rating==="down"}}async startSession(e=!1){if(!(!this.backend||this.sessionStarted&&!e)){this.sessionStarted=!0,this.sessionFailed=!1;try{let o=await this.backend.start(this.context);if(this.memoryOffer=o.memoryOffer,o.messages.length){this.messages=o.messages.map(a=>this.fromServer(a));let n=[...o.messages].reverse().find(a=>a.role==="assistant");this.chips=n&&n.chips.length?n.chips:null}o.pendingActions.length&&await this.actions?.run(o.pendingActions,"now"),await this.actions?.onSession?.();let i=this.openFlag(),s=o.demo;s&&["starting","live","paused"].includes(s.state)&&!this.demo?this.attachDemo(s):!this.demo&&i&&(this.setOpenFlag(!1),this.requestClose())}catch(o){this.sessionStarted=!1,this.sessionFailed=!0,this.challengeFailed=o instanceof D||o instanceof U&&o.status===401}}}async openChallenge(){return this.challenge="checking",await this.updateComplete,this.renderRoot.querySelector(".challenge-box")}challengeInteractive(){this.challenge="interactive"}closeChallenge(){this.challenge="off"}async syncFromServer(){if(!this.backend||this.busy&&this.voiceState!=="live"||!this.sessionStarted||this.backend.chatId===null)return;let e=[...this.messages].reverse().find(o=>o.serverId)?.serverId;try{let o=await this.backend.chat(e),i=new Set(this.messages.map(n=>n.serverId)),s=o.messages.filter(n=>!i.has(n.id));s.length&&(this.messages=[...this.messages,...s.map(n=>this.fromServer(n))]),o.pendingActions.length&&await this.actions?.run(o.pendingActions,"now")}catch{}}collapse(){this.requestClose()}addNote(e){this.messages=[...this.messages,{id:this.nextId++,role:"kora",text:e}]}addLinks(e){let o=[...this.messages].reverse().find(s=>s.role==="kora");if(!o)return;let i=e.map((s,n)=>({id:`l${n}`,title:s.title,url:"",path:s.path}));this.messages=this.messages.map(s=>s.id===o.id?{...s,sources:[...s.sources??[],...i]}:s)}announce(e){this.announcement=e}async startDemo(e){try{await this.mountDemo((o,i)=>o.startDemo(i,e))}catch(o){o instanceof U&&o.status===404||this.backend?.patchAction(e.id,"failed").catch(()=>{}),this.addNote(l.demoFailed)}}async attachDemo(e){try{await this.mountDemo((o,i)=>o.attachDemo(i,e))}catch{this.setOpenFlag(!1)}}async mountDemo(e){if(!this.backend)return;this.demo?.destroy(),this.demo=null,this.demoSize="panel",this.demoActive=!0,await this.updateComplete;let o=this.renderRoot.querySelector(".demo-slot");try{if(!o)throw new Error("no slot");let i=await import("./demo-OUXQ3FVA.js"),s=(globalThis.devicePixelRatio??1)>=1.5?2:1;this.demo=await e(i,{backend:this.backend,slot:o,dpr:s,size:globalThis.matchMedia?.(po).matches===!0?"theatre":"panel",onLayout:n=>{this.demoSize=n},reduced:globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0,runAction:n=>{this.actions?.run([n],"after-done")},...Ye()?{hear:()=>{this.consenting=!0}}:{},onEnded:()=>{this.setOpenFlag(!1),this.syncFromServer()},onClosed:()=>{this.demo=null,this.demoActive=!1,this.setOpenFlag(!1)}}),this.setOpenFlag(!0),this.demo?.setVoice(this.voiceState==="live"||this.voiceState==="connecting")}catch(i){throw this.demo=null,this.demoActive=!1,i}}openFlag(){try{return globalThis.localStorage.getItem(Ee)===ze}catch{return!1}}setOpenFlag(e){if(this.backend)try{e?globalThis.localStorage.setItem(Ee,ze):this.openFlag()&&globalThis.localStorage.removeItem(Ee)}catch{}}endDemo(){let e=this.demo;this.setOpenFlag(!1),e&&(this.demo=null,this.demoActive=!1,e.stop().catch(()=>{}).finally(()=>e.destroy()))}async startCall(){if(this.consenting=!1,!this.backend)return;await this.startSession();let e=this.renderRoot.querySelector("audio");e&&(this.voice??=Tt({backend:this.backend,audio:e,context:()=>this.context,onState:this.onVoiceState}),await this.voice.start())}toggleMute(){this.muted=!this.muted,this.voice?.setMuted(this.muted)}setReply(e,o){this.messages=this.messages.map(i=>i.id===e?{...i,...o}:i)}async send(e){let o=e.trim();if(o===""||this.busy)return;this.backend&&(this.sessionFailed||!this.sessionStarted)&&await this.startSession(!0),this.memoryOffer=null,this.memoryPanel=null;let i=this.messages,s={id:this.nextId++,role:"kora",text:""};this.messages=[...i,{id:this.nextId++,role:"visitor",text:o},s],this.draft="",this.chips=[],this.busy=!0,this.status="",this.announcement=l.replying,this.stickToBottom=!0;let n=new AbortController;this.controller=n;let a="",c="",h=[];try{for await(let u of this.responder.reply({text:o,history:i,context:this.context},n.signal))typeof u=="string"?(a+=u,this.status="",this.setReply(s.id,{text:a})):(h=this.handleEvent(u,s.id,h),u.type==="error"&&(c=u.code));if(a===""){let u=n.signal.aborted,p=u?l.stopped:c==="TIMEOUT"?l.timeout:l.replyFailed;this.setReply(s.id,{text:p,failed:!u}),a=p}else h.length&&await this.actions?.run(h,"after-done")}catch(u){if(n.signal.aborted)a===""&&(this.setReply(s.id,{text:l.stopped}),a=l.stopped);else{let p=u instanceof U&&u.code==="TURN_IN_PROGRESS";this.setReply(s.id,{text:p?l.busyTurn:l.replyFailed,failed:!0}),a=p?l.busyTurn:l.replyFailed}}finally{this.announcement=a,this.busy=!1,this.status="",this.controller=null}this.focusComposer()}handleEvent(e,o,i){switch(e.type){case"status":return this.status=l.status[e.phase]??"",i;case"sources":return this.setReply(o,{sources:e.sources}),i;case"chips":return this.chips=e.chips,i;case"actions":return this.actions?.run(e.actions,"now"),e.actions;case"done":return this.setReply(o,{serverId:e.messageId,outcome:e.outcome}),i;case"error":return i;default:return i}}stop(){this.controller?.abort()}requestClose(){this.endDemo(),this.open=!1,this.onClose()}async forget(){this.confirmingDelete=!1,this.controller?.abort();try{await this.backend?.forget()}catch{}this.messages=[{id:this.nextId++,role:"kora",text:l.greeting}],this.chips=null,this.announcement=l.forgotten,this.sessionStarted=!1,await this.startSession()}topics(e){return new Intl.ListFormat("en").format([...new Set([...e.pages.map(o=>o.title),...e.modules])].slice(0,3))}async remember(e){let o=this.memoryOffer;try{let i=await this.backend?.memory(e);this.memoryPanel=this.memoryPanel&&i?i:null,o&&(this.memoryOffer=null,this.addNote(e==="yes"?l.memoryOn:l.memoryOff))}catch{}}async toggleMemoryPanel(){if(this.memoryPanel){this.memoryPanel=null;return}try{this.memoryPanel=await this.backend?.memory("read")??null}catch{}}async notYou(){this.controller?.abort(),this.backend?.notYou(),this.memoryOffer=null,this.memoryPanel=null,this.messages=[{id:this.nextId++,role:"kora",text:l.greeting}],this.chips=null,this.sessionStarted=!1,await this.startSession()}renderMemory(){if(!this.backend)return x;let e=(a,c,h)=>$`<button class=${a} type="button" @click=${h}>${c}</button>`,o=this.memoryOffer;if(o&&!this.memoryPanel&&this.messages.length===1&&!this.busy&&this.voiceState==="idle")return $`<div class="memory" role="group" aria-label=${l.memoryLabel}>
        <p>${l.memoryWelcome.replace("{topics}",this.topics(o))}</p>
        <div>${e("primary",l.memoryYes,()=>{this.remember("yes")})} ${e("link",l.memoryFresh,()=>{this.remember("no")})}
        ${e("link",l.memoryForgetMe,()=>{this.forget()})} ${e("link",l.notYou,()=>{this.notYou()})}</div>
      </div>`;let i=this.memoryPanel;if(!i)return x;let s=i.profile,n=i.state==="off"?[l.memoryIsOff]:s&&(s.pages.length||s.modules.length)?[`${l.memoryLooked}: ${this.topics(s)}.`,l.memoryStat.replace("{stage}",l.memoryStage[s.stage]).replace("{visits}",String(s.visits))]:[l.memoryNone];return $`<div class="memory" role="group" aria-label=${l.memoryLabel}>
      ${n.map(a=>$`<p>${a}</p>`)}
      <div>${i.state==="none"?x:$`${i.state==="off"?e("primary",l.memoryTurnOn,()=>{this.remember("yes")}):$`${e("link",l.memoryForgetThis,()=>{this.remember("clear")})} ${e("link",l.memoryTurnOff,()=>{this.remember("no")})}`}`}
      ${e("link",l.notYou,()=>{this.notYou()})}</div>
    </div>`}onPanelKeydown(e){e.key==="Escape"&&(e.stopPropagation(),this.requestClose())}onComposerKeydown(e){e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),this.send(this.draft))}onLogScroll(e){let o=e.currentTarget;this.stickToBottom=o.scrollHeight-o.scrollTop-o.clientHeight<co}renderSources(e){let o=(e.sources??[]).map(i=>({s:i,href:uo(i)})).filter(i=>i.href!==null);return o.length?$`<ul class="sources" aria-label=${l.sourcesLabel}>
      ${o.map(({s:i,href:s})=>$`<li><a href=${s}>${i.title}</a></li>`)}
    </ul>`:x}async rate(e,o,i){if(!this.backend||!e.serverId)return;let s={rating:e.rating,reasoned:e.reasoned};this.setReply(e.id,{rating:o,reasoned:o==="up"||i!==void 0});try{await this.backend.rate(e.serverId,o,i),(o==="up"||i!==void 0)&&(this.announcement=l.thanks)}catch{this.setReply(e.id,s)}}renderRate(e){if(!this.backend||e.role!=="kora"||!e.serverId||!e.outcome||e.failed)return x;let o=(i,s)=>$`<button type="button" aria-pressed=${e.rating===i} @click=${()=>{this.rate(e,i)}}>${s}</button>`;return $`<div class="rate" role="group" aria-label=${l.rateLabel}>${o("up",l.rateUp)}${o("down",l.rateDown)}</div>
      ${e.rating==="down"&&!e.reasoned?$`<div class="rate" role="group" aria-label=${l.reasonLabel}>${l.reasons.map(([i,s])=>$`<button type="button" @click=${()=>{this.rate(e,"down",i)}}>${s}</button>`)}</div>`:x}`}renderMessage(e){let o=e.text===""&&this.busy;return $`<div class=${Be({message:!0,[e.role]:!0,failed:e.failed===!0})}>
      <span class="sr-only">${e.role==="visitor"?l.visitorSaid:l.koraSaid} </span>
      ${o?$`${this.status?$`<span class="status">${this.status}</span>`:x}<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>`:$`<span class="text">${e.text}</span>`}
      ${this.renderSources(e)}${this.renderRate(e)}
    </div>`}renderChips(){if(this.busy)return x;let o=this.messages.length===1&&this.chips===null?l.chips:this.chips;return!o||!o.length?x:$`<ul class="chips" aria-label=${l.chipsLabel}>
      ${o.map(i=>$`<li><button class="chip" type="button" @click=${()=>{this.send(i)}}>${i}</button></li>`)}
    </ul>`}renderVoice(){if(!this.backend)return x;if(this.consenting)return $`<div class="voice-notice" role="group" aria-label=${l.voiceTitle}>
        <p>${l.voiceNotice}</p>
        <div><button class="primary" type="button" @click=${()=>{this.startCall()}}>${l.voiceStart}</button>
        <button class="link" type="button" @click=${()=>this.consenting=!1}>${l.voiceCancel}</button></div>
      </div>`;if(this.voiceState==="connecting")return $`<p class="voice-bar" role="status">${l.voiceConnecting}</p>`;if(this.voiceState==="live")return $`<div class="voice-bar" role="group" aria-label=${l.voiceListening}>
        <span class="live-dot" aria-hidden="true"></span><span>${l.voiceListening}</span>
        <button class="link" type="button" aria-pressed=${this.muted?"true":"false"} @click=${this.toggleMute}>${this.muted?l.unmute:l.mute}</button>
        <button class="link end" type="button" @click=${()=>{this.voice?.end()}}>${l.endCall}</button>
      </div>`;if(this.voiceState==="failed"){let e=this.voiceFailure==="mic"?l.voiceMic:this.voiceFailure==="lost"?l.voiceLost:l.voiceConnect;return $`<p class="voice-bar error" role="alert">${e}</p>`}return x}renderFooter(){return $`<div class="foot">
      <button class="link note-toggle" type="button" aria-expanded=${this.noticeOpen?"true":"false"} aria-controls="kora-notice" @click=${()=>this.noticeOpen=!this.noticeOpen}>
        ${l.noticeShort}
      </button>
      ${this.backend?this.confirmingDelete?$`<p class="confirm" role="alert">
              ${l.forgetConfirm}
              <button class="link" type="button" @click=${()=>{this.forget()}}>${l.forgetYes}</button>
              <button class="link" type="button" @click=${()=>this.confirmingDelete=!1}>${l.forgetNo}</button>
            </p>`:$`<span class="foot-links"><button class="link" type="button" @click=${()=>this.confirmingDelete=!0}>${l.forget}</button>
            <button class="link" type="button" aria-expanded=${this.memoryPanel?"true":"false"} @click=${()=>{this.toggleMemoryPanel()}}>${l.memoryLabel}</button></span>`:x}
      <p class="notice" id="kora-notice" ?hidden=${!this.noticeOpen}>${this.backend?l.notice:l.demoNotice}</p>
    </div>`}render(){let e=this.draft.trim()!==""&&!this.busy;return $`
      <section
        class=${Be({panel:!0,touring:this.demoActive,theatre:this.demoActive&&this.demoSize==="theatre"})}
        role="dialog"
        aria-modal="false"
        aria-label=${l.dialogLabel}
        @keydown=${this.onPanelKeydown}
      >
        <div class="head">
          <div class="title">
            <span class="logo" aria-hidden="true">${ce(le.logo,16)}</span>
            <h2>${l.title}</h2>
            <span class="badge">${l.badge}</span>
          </div>
          <div class="actions">
            <a class="demo" href=${this.demoUrl}>${l.bookDemo}</a>
            <button class="icon-button" type="button" aria-label=${l.close} @click=${this.requestClose}>
              ${ce(le.close)}
            </button>
          </div>
        </div>
        ${this.demoMode?$`<p class="banner">${l.demoMode}</p>`:x}
        ${this.sessionFailed?$`<p class="banner error" role="alert">
              ${this.challengeFailed?l.challengeFailed:l.sessionFailed} <button class="link" type="button" @click=${()=>{this.startSession(!0)}}>${l.retry}</button>
            </p>`:x}
        ${this.challenge==="off"?x:$`<div class="challenge" role="status">
              <p>${this.challenge==="interactive"?l.challengeInteractive:l.challengeChecking}</p>
              <div class=${this.challenge==="interactive"?"challenge-box seen":"challenge-box"}></div>
            </div>`}
        ${this.demoActive?$`<div class="demo-slot"></div>`:x}
        <div class="log" role="log" aria-live="off" aria-busy=${this.busy?"true":"false"} @scroll=${this.onLogScroll}>
          ${_t(this.messages,o=>o.id,o=>this.renderMessage(o))} ${this.renderChips()}
        </div>
        <div class="sr-only" role="status" aria-live="polite">${this.announcement}</div>
        <audio hidden></audio>
        ${this.renderVoice()}
        ${this.renderMemory()}
        <form
          @submit=${o=>{o.preventDefault(),this.send(this.draft)}}
        >
          <textarea
            rows="1"
            aria-label=${l.composerLabel}
            placeholder=${this.voiceState==="live"?l.onCall:l.composerPlaceholder}
            ?disabled=${this.voiceState==="live"||this.voiceState==="connecting"}
            .value=${this.draft}
            @input=${o=>this.draft=o.target.value}
            @keydown=${this.onComposerKeydown}
          ></textarea>
          ${this.backend&&Ye()&&this.voiceState!=="live"&&this.voiceState!=="connecting"?$`<button class="mic" type="button" aria-label=${l.talk} @click=${()=>this.consenting=!0}>${ce(ho)}</button>`:x}
          ${this.busy?$`<button class="send" type="button" aria-label=${l.stop} @click=${this.stop}>
                ${ce(le.stop)}
              </button>`:$`<button class="send" type="submit" aria-label=${l.send} ?disabled=${!e}>
                ${ce(le.send)}
              </button>`}
        </form>
        ${this.renderFooter()}
      </section>
    `}};customElements.get(Pe)||customElements.define(Pe,Ce);var mo=r=>typeof r=="object"&&r!==null&&typeof r.visitorId=="string"&&(r.chatId===null||typeof r.chatId=="string");function Ct(r=()=>window.localStorage){let t=null,e=!0;return{get persistent(){return e},read(){try{let o=r().getItem(Te);if(o===null)return t;let i=JSON.parse(o);return mo(i)?i:t}catch{return e=!1,t}},write(o){t=o;try{r().setItem(Te,JSON.stringify(o))}catch{e=!1}},clear(){t=null;try{r().removeItem(Te)}catch{e=!1}}}}function Di(r,t){let e=document.createElement(Pe);if(e.demoUrl=ue(t.demoUrl,document.baseURI)??new URL("/demo/",document.baseURI).href,e.onClose=t.onClose,e.context=t.context??{},t.responder)e.responder=t.responder,e.demoMode=!1;else if(ue(t.apiUrl,document.baseURI)){let o=ue(t.apiUrl,document.baseURI),i={open:()=>e.openChallenge(),interactive:()=>e.challengeInteractive(),close:()=>e.closeChallenge()},s=Ge({apiUrl:o,store:Ct(),botChallenge:Ze({apiUrl:o,box:i})});e.backend=s,e.responder=Je(s),e.demoMode=!1;let n=tt({backend:s,announce:a=>e.announce(a),note:a=>e.addNote(a),offer:a=>e.addLinks(a),afterPrefill:()=>e.collapse()});e.actions=ot(n,a=>{e.startDemo(a)})}return r.append(e),{open:()=>{e.open=!0},close:()=>{e.open=!1},destroy:()=>{e.remove()},setContext:o=>{e.context=o}}}export{Ce as KoraWidget,je as createPlaceholderResponder,Di as mount};
