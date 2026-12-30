function me(r,t){if(typeof r!="string"||r.trim()==="")return null;try{let e=new URL(r.trim(),t);return e.protocol==="https:"||e.protocol==="http:"?e.href:null}catch{return null}}async function*qe(r,t){let e=r.getReader(),o=new TextDecoder("utf-8"),i="",s=()=>{e.cancel().catch(()=>{})};t?.addEventListener("abort",s,{once:!0});try{for(;;){let{done:a,value:c}=await e.read();if(a)break;i+=o.decode(c,{stream:!0}).replace(/\r\n?/g,`
`);let p=i.indexOf(`

`);for(;p!==-1;){let u=i.slice(0,p);i=i.slice(p+2);let h=Ye(u);h&&(yield h),p=i.indexOf(`

`)}}i+=o.decode();let n=Ye(i);n&&(yield n)}finally{t?.removeEventListener("abort",s),e.releaseLock()}}function Ye(r){let t=r.split(`
`).filter(e=>e.startsWith("data:")).map(e=>e.slice(5).replace(/^ /,"")).join(`
`);if(t==="")return null;try{let e=JSON.parse(t);return typeof e=="object"&&e!==null&&!Array.isArray(e)?e:null}catch{return null}}var U=class extends Error{constructor(e,o){super(`${e} ${o}`);this.status=e;this.code=o}},Vt=.8,Kt=()=>{let r=new Uint8Array(12);return crypto.getRandomValues(r),`t${btoa(String.fromCharCode(...r)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}`},Me=r=>({...r.page?{path:r.page}:{},...r.title?{title:r.title}:{},...r.section?{section:r.section}:{}});function We(r){let{store:t,botChallenge:e}=r,o=r.apiUrl.replace(/\/+$/,""),i=r.now??Date.now,s=r.fetchFn??((...d)=>fetch(...d)),n=null,a=0,c=t.read()?.visitorId??null,p=t.read()?.chatId??null,u,h=null,$={},g=async d=>{try{return await d.json()}catch{return{}}},v=async d=>{let b=await g(d);throw new U(d.status,b.error?.code??"ERROR")};function m(){clearTimeout(u);let d=Math.max(1e3,(a-i())*Vt);u=setTimeout(()=>{_().catch(()=>{})},d)}let T=d=>{n=String(d.token),a=Number(d.expiresAt),m()};async function H(d){$=d;let b=J=>s(`${o}/sessions`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({...c?{visitorId:c}:{},...p?{chatId:p}:{},...J?{botToken:J}:{},context:Me(d)})}),w=c?void 0:await e?.(),A=await b(w);if(A.status===401&&e&&!w&&(w=await e(),w&&(A=await b(w))),!A.ok)return v(A);let E=(await g(A)).data??{};return T(E),c=String(E.visitorId),p=String(E.chatId),t.write({visitorId:c,chatId:p}),{visitorId:c,chatId:p,resumed:E.resumed===!0,messages:E.messages??[],pendingActions:E.pendingActions??[],demo:E.demo??null,memoryOffer:E.memory?.offer===!0?E.memory.summary??null:null}}function f(d=$){return h??=H(d).finally(()=>{h=null}),h}async function _(){if(c===null){await f();return}let d=await s(`${o}/token`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({visitorId:c})});if(d.status===401){await f();return}if(!d.ok)return v(d);T((await g(d)).data??{})}async function S(){return n===null||p===null?await f():i()>a-3e4&&await _(),n}async function y(d,b={}){let w=async()=>s(`${o}${d}`,{...b,headers:{...b.headers,authorization:`Bearer ${await S()}`}}),A=await w();return A.status===401&&(n=null,await _(),A=await w()),A}let C=async(d="")=>{if(await S(),p===null)throw new U(0,"NO_CHAT");return`/chats/${p}${d}`};async function*P(d,b){let w=await C("/turns"),A=JSON.stringify({text:d.text,clientTurnId:Kt(),context:Me(d.context)}),E=await y(w,{method:"POST",headers:{"content-type":"application/json"},body:A,signal:b});if(E.ok||await v(E),E.body===null)throw new U(E.status,"NO_BODY");let J=!1;for await(let M of qe(E.body,b)){let B=M.type;B==="delta"&&typeof M.text=="string"?yield{type:"delta",text:M.text}:B==="status"?yield{type:"status",phase:String(M.phase)}:B==="sources"?yield{type:"sources",sources:M.sources??[]}:B==="actions"?yield{type:"actions",actions:M.actions??[]}:B==="chips"?yield{type:"chips",chips:M.chips??[]}:B==="done"?(J=!0,yield{type:"done",outcome:String(M.outcome),messageId:typeof M.messageId=="string"?M.messageId:void 0}):B==="error"&&(J=!0,yield{type:"error",code:String(M.code),message:String(M.message??"")})}!J&&!b.aborted&&(yield{type:"error",code:"STREAM_ENDED",message:""})}async function I(d){let b=await y(await C(d?`?after=${encodeURIComponent(d)}`:""));if(!b.ok)return v(b);let w=(await g(b)).data??{};return{messages:w.messages??[],pendingActions:w.pendingActions??[],voiceActive:w.voiceActive===!0}}async function G(d,b,w=!1){let A=await y(await C(`/actions/${encodeURIComponent(d)}`),{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({state:b}),keepalive:w});!A.ok&&A.status!==404&&await v(A)}async function L(d,b,w){let A=await y(await C(`/messages/${encodeURIComponent(d)}/feedback`),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(w?{rating:b,reason:w}:{rating:b})});A.ok||await v(A)}async function R(){let d=await y(await C(),{method:"DELETE"});!d.ok&&d.status!==404&&await v(d),t.clear(),c=null,p=null,n=null,clearTimeout(u)}async function he(d){let b=d==="read"?{}:d==="clear"?{method:"DELETE"}:{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({answer:d})},w=await y(d==="read"||d==="clear"?"/memory":"/memory/consent",b);return w.ok?(await g(w)).data??{}:v(w)}function Mt(){t.clear(),c=null,p=null,n=null,clearTimeout(u)}let pe=async()=>{if(await S(),p===null)throw new U(0,"NO_CHAT");return p};async function It(d,b={}){let w=await y("/leads",{method:"POST",headers:{"content-type":"application/json"},keepalive:b.keepalive===!0,body:JSON.stringify({chatId:await pe(),fields:d,...b.confirmed?{confirmed:!0}:{}})});w.ok||await v(w)}async function Ot(){let d=await y("/leads/confirm",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chatId:await pe()})});return d.ok?((await g(d)).data??{}).confirmed===!0:v(d)}async function Lt(d,b){let w=await pe(),A=await y("/voice/sessions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({chatId:w,sdp:d,context:Me(b)})});if(!A.ok)return v(A);let E=(await g(A)).data??{};return{voiceSessionId:String(E.voiceSessionId),sdp:String(E.sdp)}}async function Ut(d,b=!1){let w=await y(`/voice/sessions/${encodeURIComponent(d)}`,{method:"DELETE",keepalive:b});!w.ok&&w.status!==404&&await v(w)}let ue=(d="")=>`/demo/sessions${d}`;async function Dt(d,b){let w={chatId:await pe(),actionId:d,reduced:b.reduced,dpr:b.dpr,...b.fit?{fit:b.fit}:{}},A=await y(ue(),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(w)});return A.ok?(await g(A)).data??{}:v(A)}async function Ht(d){let b=await y(ue(`/${encodeURIComponent(d)}/ticket`),{method:"POST"});return b.ok?String(((await g(b)).data??{}).ticket):v(b)}async function Nt(d,b){let w=await y(ue(`/${encodeURIComponent(d)}/control`),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({command:b})});!w.ok&&w.status!==404&&await v(w)}async function Ft(d,b=!1){let w=await y(ue(`/${encodeURIComponent(d)}`),{method:"DELETE",keepalive:b});!w.ok&&w.status!==404&&await v(w)}return{start:f,refresh:_,turn:P,chat:I,patchAction:G,rate:L,forget:R,memory:he,notYou:Mt,postLead:It,confirmLead:Ot,voiceStart:Lt,voiceEnd:Ut,destroy:()=>clearTimeout(u),authed:y,demoStart:Dt,demoTicket:Ht,demoControl:Nt,demoStop:Ft,streamUrl:()=>`${o.replace(/^http/,"ws")}/demo/stream`,get chatId(){return p},get apiUrl(){return o}}}function Ge(r){return{async*reply(t,e){for await(let o of r.turn(t,e))yield o.type==="delta"?o.text:o}}}var Bt="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";var D=class extends Error{constructor(e){super(`bot check: ${e}`);this.reason=e}};function jt(){let r=window;return r.turnstile?Promise.resolve(r.turnstile):new Promise((t,e)=>{let o=document.createElement("script"),i=n=>{o.remove(),e(new D(n))},s=setTimeout(()=>i("script_timeout"),15e3);o.src=Bt,o.async=!0,o.onload=()=>{clearTimeout(s),r.turnstile?t(r.turnstile):i("script_missing")},o.onerror=()=>{clearTimeout(s),i("script_blocked")},document.head.append(o)})}function Je(r){let{box:t}=r,e=r.apiUrl.replace(/\/+$/,""),o=r.fetchFn??((...a)=>fetch(...a)),i=r.loadScript??jt,s;async function n(){if(s!==void 0)return s;let a=await o(`${e}/config`);if(a.status===404)return null;if(!a.ok)throw new D("config");let c=(await a.json()).data?.botCheck;return s=c?.provider==="turnstile"&&c.siteKey?c.siteKey:null,s}return async()=>{let a=await n();if(a===null)return;let c=await i(),p=await t.open(),u;try{return await new Promise((h,$)=>{let g=setTimeout(()=>$(new D("timeout")),6e4),v=m=>{clearTimeout(g),$(m)};u=c.render(p,{sitekey:a,appearance:"interaction-only",size:"flexible",theme:"auto",callback:m=>{clearTimeout(g),h(m)},"before-interactive-callback":()=>t.interactive(),"error-callback":()=>v(new D("error")),"timeout-callback":()=>v(new D("interactive_timeout")),"expired-callback":()=>v(new D("expired"))})})}finally{if(u!==void 0)try{c.remove(u)}catch{}t.close()}}}var Qe={askLabel:"Ask Kora",askHint:"about KEBS.AI",bookDemo:"Book a demo",opening:"Opening…",unavailable:"Kora is unavailable right now. You can still book a demo and our team will help.",retry:"Try again",minimize:"Minimize Kora",restore:"Show Kora"};var l={...Qe,dialogLabel:"Kora, the KEBS.AI assistant",title:"Kora",badge:"AI assistant",close:"Close chat",greeting:"Hi, I'm Kora, an AI assistant for KEBS.AI. Ask me about the platform, or I can help you book a demo.",demoMode:"Demo mode: the Kora backend is not connected yet, so replies are placeholders.",composerLabel:"Message Kora",composerPlaceholder:"Ask about KEBS.AI…",send:"Send",stop:"Stop",noticeShort:"AI can make mistakes",notice:"Kora is an AI assistant and can make mistakes. Check important details with our team. Messages go to an AI service and are kept so we can improve answers; you can delete this chat at any time.",demoNotice:"Kora is an AI assistant and can make mistakes. Check important details with our team.",sourcesLabel:"Sources",talk:"Talk to Kora",voiceTitle:"Talk to Kora",voiceNotice:"Kora is an AI assistant. Your voice is sent to OpenAI so Kora can hear and answer you. A text transcript of the call is kept with this chat so our team can improve answers. The audio is not kept. You can end the call at any time.",voiceStart:"Start talking",voiceCancel:"Cancel",voiceConnecting:"Connecting…",voiceListening:"On a call. Kora can hear you.",mute:"Mute",unmute:"Unmute",endCall:"End call",onCall:"On a call: just speak, or end the call to type",onTour:"The tour is running. You can type when it ends.",voiceMic:"Kora could not use your microphone. Check your browser's permission, or type your question.",voiceConnect:"Kora could not start the call. You can type your question instead.",voiceLost:"The call ended. You can start it again, or type your question.",contactTeam:"Contact the team",leadNotice:"When you send the form, KEBS.AI also keeps these details with this chat so the team can follow up.",forget:"Delete this chat",forgetConfirm:"Delete this chat and its record?",forgetYes:"Delete",forgetNo:"Keep",forgotten:"This chat was deleted.",status:{searching:"Looking through the KEBS.AI site…",reading:"Reading the pages…",checking:"Checking the answer…"},busyTurn:"Kora is still answering your last message. Please wait a moment.",timeout:"That took too long. Please try again.",sessionFailed:"Kora could not connect. Please try again, or book a demo and our team will help.",challengeChecking:"Checking your browser…",challengeInteractive:"Please confirm you are a person to start chatting.",challengeFailed:"Kora could not check your browser. Please try again, or book a demo and our team will help.",visitorSaid:"You said:",koraSaid:"Kora said:",replying:"Kora is replying",stopped:"Stopped.",replyFailed:"I can't answer right now. Please book a demo and our team will help.",rateLabel:"Rate this answer",rateUp:"Helpful",rateDown:"Not helpful",reasonLabel:"What was wrong?",reasons:[["wrong","Wrong"],["unclear","Unclear"],["slow","Too slow"],["other","Other"]],thanks:"Thanks for the feedback.",demoFailed:"Kora could not start the tour right now. You can keep asking me questions.",chipsLabel:"Suggested questions",chips:["What does KEBS.AI do?","Tell me about timesheets","How do I book a demo?"],memoryLabel:"What Kora remembers",memoryWelcome:"Welcome back. Last time you looked at {topics}. Pick up there?",memoryYes:"Yes, pick up",memoryFresh:"Start fresh",memoryForgetMe:"Forget me",notYou:"Not you?",memoryOn:"Got it. Kora will pick up from there.",memoryOff:"Okay. Kora will not remember you.",memoryNone:"Kora keeps nothing about you yet.",memoryIsOff:"Memory is off. Kora keeps nothing.",memoryLooked:"You looked at",memoryStat:"Step: {stage}. Visits: {visits}.",memoryStage:{explored:"browsing",prefilled:"filled in the demo form",booked:"booked a demo"},memoryForgetThis:"Forget this",memoryTurnOff:"Turn memory off",memoryTurnOn:"Turn memory on"};var Ze="form.p-form",zt=4e3,Xe=r=>r.replace(/\s+/g," ").trim().toLowerCase(),ee=(r,t)=>r.replace(/\/+$/,"")===t.replace(/\/+$/,""),te=r=>typeof r=="string"&&/^\/(?!\/)[^\\\s]*$/.test(r)?r:null;function et(r){let{backend:t,announce:e,note:o}=r,i=r.doc??document,s=r.loc??location,n=r.navigate??(f=>s.assign(f)),a=r.successPath??"/demo-thank-you/",c=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0,p=new Set,u=(f,_,S=!1)=>{p.has(f.id)||(p.add(f.id),t.patchAction(f.id,_,S).catch(()=>{}))};function h(f){let _=te(f.args.path);if(_===null)return"failed";if(!ee(s.pathname,_))return"wait";let S=Xe(String(f.args.section??"")),y=[...i.querySelectorAll("h1, h2, h3, h4")].find(P=>Xe(P.textContent??"")===S);if(!y)return"failed";y.scrollIntoView({block:"center",behavior:c()?"auto":"smooth"});let C={outline:y.style.outline,offset:y.style.outlineOffset};return y.style.outline="3px solid #0d7a6e",y.style.outlineOffset="4px",setTimeout(()=>{y.style.outline=C.outline,y.style.outlineOffset=C.offset},zt),e(`Marked the section "${(y.textContent??"").trim()}" on this page.`),"done"}function $(f){let _=te(f.args.path);if(_===null)return"failed";if(!ee(s.pathname,_))return"wait";let S=i.querySelector(Ze);if(!S)return"failed";let y=R=>{R.dispatchEvent(new Event("input",{bubbles:!0})),R.dispatchEvent(new Event("change",{bubbles:!0}))},C=f.args.role,P=S.querySelector('select[name="role"]'),I=P!==null&&(P.value===""||P.selectedIndex<=0);P&&I&&typeof C=="string"&&[...P.options].some(R=>R.value===C)&&(P.value=C,y(P));let G=Array.isArray(f.args.modules)?f.args.modules.map(String):[];for(let R of S.querySelectorAll('input[type="checkbox"][name="modules"]'))G.includes(R.value)&&!R.checked&&(R.checked=!0,y(R));let L=S.querySelector('textarea[name="notes"]');return L&&L.value.trim()===""&&typeof f.args.notes=="string"&&f.args.notes&&(L.value=f.args.notes.slice(0,500),y(L)),S.scrollIntoView({block:"start",behavior:c()?"auto":"smooth"}),e("The demo form is filled in. Please check it, add your details and send it."),o(l.leadNotice),r.afterPrefill?.(),"done"}let g=(f,_,S)=>{if(p.has(f.id))return;if(f.type==="offer_person"){let P=te(f.args.contactPath),I=te(f.args.demoPath);return r.offer?.([...P?[{title:l.contactTeam,path:P}]:[],...I?[{title:l.bookDemo,path:I}]:[]]),u(f,"done")}let y=te(f.args.path);if(y===null)return u(f,"failed");if(f.type==="show_page"){if(ee(s.pathname,y))return u(f,"done");_==="after-done"&&S.to===null&&(S.to=y,u(f,"done",!0));return}let C=f.type==="highlight_section"?h(f):$(f);if(C==="wait"){_==="after-done"&&S.to===null&&(S.to=y);return}return u(f,C)},v={run(f,_){let S={to:null};for(let y of f)g(y,_,S);S.to!==null&&n(new URL(S.to,s.href).href)}};function m(){let f=_=>{let S=_.target;if(!(S instanceof HTMLFormElement)||!S.matches(Ze))return;let y=new FormData(S);if(String(y.get("_honey")??"").trim()!=="")return;let C={name:String(y.get("name")??""),email:String(y.get("email")??""),company:String(y.get("company")??""),role:String(y.get("role")??""),modules:y.getAll("modules").map(String),notes:String(y.get("notes")??"")};if(C.name.trim()===""&&C.email.trim()==="")return;let P=!1,I=L=>{P||(P=!0,t.postLead(C,{confirmed:L,keepalive:!0}).catch(()=>{}))},G=globalThis.navigation;if(G){let L=setTimeout(()=>I(!1),3e3);G.addEventListener("navigate",R=>{let he=R.destination?.url;clearTimeout(L),I(typeof he=="string"&&ee(new URL(he,s.href).pathname,a))},{once:!0}),addEventListener("pagehide",()=>I(!1),{once:!0})}else I(!1)};return i.addEventListener("submit",f,!0),()=>i.removeEventListener("submit",f,!0)}async function T(){ee(s.pathname,a)&&await t.confirmLead().catch(()=>!1)}let H=m();return{...v,onSession:T,destroy:H}}function tt(r,t,e=()=>document.visibilityState==="visible"){let o=new Set;return{...r,run(i,s){let n=[];for(let a of i){if(a.type!=="start_demo"){n.push(a);continue}o.has(a.id)||!e()||(o.add(a.id),t(a))}return n.length?r.run(n,s):void 0}}}var fe=globalThis,ge=fe.ShadowRoot&&(fe.ShadyCSS===void 0||fe.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ie=Symbol(),ot=new WeakMap,oe=class{constructor(t,e,o){if(this._$cssResult$=!0,o!==Ie)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(ge&&t===void 0){let o=e!==void 0&&e.length===1;o&&(t=ot.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),o&&ot.set(e,t))}return t}toString(){return this.cssText}},ye=r=>new oe(typeof r=="string"?r:r+"",void 0,Ie),Oe=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((o,i,s)=>o+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[s+1],r[0]);return new oe(e,r,Ie)},it=(r,t)=>{if(ge)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let o=document.createElement("style"),i=fe.litNonce;i!==void 0&&o.setAttribute("nonce",i),o.textContent=e.cssText,r.appendChild(o)}},Le=ge?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let o of t.cssRules)e+=o.cssText;return ye(e)})(r):r;var{is:Yt,defineProperty:qt,getOwnPropertyDescriptor:Wt,getOwnPropertyNames:Gt,getOwnPropertySymbols:Jt,getPrototypeOf:Qt}=Object,ve=globalThis,rt=ve.trustedTypes,Zt=rt?rt.emptyScript:"",Xt=ve.reactiveElementPolyfillSupport,ie=(r,t)=>r,Ue={toAttribute(r,t){switch(t){case Boolean:r=r?Zt:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},nt=(r,t)=>!Yt(r,t),st={attribute:!0,type:String,converter:Ue,reflect:!1,useDefault:!1,hasChanged:nt};Symbol.metadata??=Symbol("metadata"),ve.litPropertyMetadata??=new WeakMap;var N=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=st){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let o=Symbol(),i=this.getPropertyDescriptor(t,o,e);i!==void 0&&qt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,o){let{get:i,set:s}=Wt(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:i,set(n){let a=i?.call(this);s?.call(this,n),this.requestUpdate(t,a,o)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??st}static _$Ei(){if(this.hasOwnProperty(ie("elementProperties")))return;let t=Qt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ie("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ie("properties"))){let e=this.properties,o=[...Gt(e),...Jt(e)];for(let i of o)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[o,i]of e)this.elementProperties.set(o,i)}this._$Eh=new Map;for(let[e,o]of this.elementProperties){let i=this._$Eu(e,o);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let o=new Set(t.flat(1/0).reverse());for(let i of o)e.unshift(Le(i))}else t!==void 0&&e.push(Le(t));return e}static _$Eu(t,e){let o=e.attribute;return o===!1?void 0:typeof o=="string"?o:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let o of e.keys())this.hasOwnProperty(o)&&(t.set(o,this[o]),delete this[o]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return it(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,o){this._$AK(t,o)}_$ET(t,e){let o=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,o);if(i!==void 0&&o.reflect===!0){let s=(o.converter?.toAttribute!==void 0?o.converter:Ue).toAttribute(e,o.type);this._$Em=t,s==null?this.removeAttribute(i):this.setAttribute(i,s),this._$Em=null}}_$AK(t,e){let o=this.constructor,i=o._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let s=o.getPropertyOptions(i),n=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:Ue;this._$Em=i;let a=n.fromAttribute(e,s.type);this[i]=a??this._$Ej?.get(i)??a,this._$Em=null}}requestUpdate(t,e,o,i=!1,s){if(t!==void 0){let n=this.constructor;if(i===!1&&(s=this[t]),o??=n.getPropertyOptions(t),!((o.hasChanged??nt)(s,e)||o.useDefault&&o.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,o))))return;this.C(t,e,o)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:o,reflect:i,wrapped:s},n){o&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),s!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||o||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,s]of this._$Ep)this[i]=s;this._$Ep=void 0}let o=this.constructor.elementProperties;if(o.size>0)for(let[i,s]of o){let{wrapped:n}=s,a=this[i];n!==!0||this._$AL.has(i)||a===void 0||this.C(i,void 0,s,a)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(o=>o.hostUpdate?.()),this.update(e)):this._$EM()}catch(o){throw t=!1,this._$EM(),o}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};N.elementStyles=[],N.shadowRootOptions={mode:"open"},N[ie("elementProperties")]=new Map,N[ie("finalized")]=new Map,Xt?.({ReactiveElement:N}),(ve.reactiveElementVersions??=[]).push("2.1.2");var He=globalThis,at=r=>r,be=He.trustedTypes,lt=be?be.createPolicy("lit-html",{createHTML:r=>r}):void 0,Ne="$lit$",F=`lit$${Math.random().toFixed(9).slice(2)}$`,Fe="?"+F,eo=`<${Fe}>`,Y=document,se=()=>Y.createComment(""),ne=r=>r===null||typeof r!="object"&&typeof r!="function",Ve=Array.isArray,mt=r=>Ve(r)||typeof r?.[Symbol.iterator]=="function",De=`[ 	
\f\r]`,re=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ct=/-->/g,dt=/>/g,j=RegExp(`>|${De}(?:([^\\s"'>=/]+)(${De}*=${De}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ht=/'/g,pt=/"/g,ft=/^(?:script|style|textarea|title)$/i,Ke=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),k=Ke(1),Fo=Ke(2),Vo=Ke(3),O=Symbol.for("lit-noChange"),x=Symbol.for("lit-nothing"),ut=new WeakMap,z=Y.createTreeWalker(Y,129);function gt(r,t){if(!Ve(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return lt!==void 0?lt.createHTML(t):t}var yt=(r,t)=>{let e=r.length-1,o=[],i,s=t===2?"<svg>":t===3?"<math>":"",n=re;for(let a=0;a<e;a++){let c=r[a],p,u,h=-1,$=0;for(;$<c.length&&(n.lastIndex=$,u=n.exec(c),u!==null);)$=n.lastIndex,n===re?u[1]==="!--"?n=ct:u[1]!==void 0?n=dt:u[2]!==void 0?(ft.test(u[2])&&(i=RegExp("</"+u[2],"g")),n=j):u[3]!==void 0&&(n=j):n===j?u[0]===">"?(n=i??re,h=-1):u[1]===void 0?h=-2:(h=n.lastIndex-u[2].length,p=u[1],n=u[3]===void 0?j:u[3]==='"'?pt:ht):n===pt||n===ht?n=j:n===ct||n===dt?n=re:(n=j,i=void 0);let g=n===j&&r[a+1].startsWith("/>")?" ":"";s+=n===re?c+eo:h>=0?(o.push(p),c.slice(0,h)+Ne+c.slice(h)+F+g):c+F+(h===-2?a:g)}return[gt(r,s+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),o]},ae=class r{constructor({strings:t,_$litType$:e},o){let i;this.parts=[];let s=0,n=0,a=t.length-1,c=this.parts,[p,u]=yt(t,e);if(this.el=r.createElement(p,o),z.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=z.nextNode())!==null&&c.length<a;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(Ne)){let $=u[n++],g=i.getAttribute(h).split(F),v=/([.?@])?(.*)/.exec($);c.push({type:1,index:s,name:v[2],strings:g,ctor:v[1]==="."?xe:v[1]==="?"?ke:v[1]==="@"?$e:W}),i.removeAttribute(h)}else h.startsWith(F)&&(c.push({type:6,index:s}),i.removeAttribute(h));if(ft.test(i.tagName)){let h=i.textContent.split(F),$=h.length-1;if($>0){i.textContent=be?be.emptyScript:"";for(let g=0;g<$;g++)i.append(h[g],se()),z.nextNode(),c.push({type:2,index:++s});i.append(h[$],se())}}}else if(i.nodeType===8)if(i.data===Fe)c.push({type:2,index:s});else{let h=-1;for(;(h=i.data.indexOf(F,h+1))!==-1;)c.push({type:7,index:s}),h+=F.length-1}s++}}static createElement(t,e){let o=Y.createElement("template");return o.innerHTML=t,o}};function q(r,t,e=r,o){if(t===O)return t;let i=o!==void 0?e._$Co?.[o]:e._$Cl,s=ne(t)?void 0:t._$litDirective$;return i?.constructor!==s&&(i?._$AO?.(!1),s===void 0?i=void 0:(i=new s(r),i._$AT(r,e,o)),o!==void 0?(e._$Co??=[])[o]=i:e._$Cl=i),i!==void 0&&(t=q(r,i._$AS(r,t.values),i,o)),t}var we=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:o}=this._$AD,i=(t?.creationScope??Y).importNode(e,!0);z.currentNode=i;let s=z.nextNode(),n=0,a=0,c=o[0];for(;c!==void 0;){if(n===c.index){let p;c.type===2?p=new Q(s,s.nextSibling,this,t):c.type===1?p=new c.ctor(s,c.name,c.strings,this,t):c.type===6&&(p=new Se(s,this,t)),this._$AV.push(p),c=o[++a]}n!==c?.index&&(s=z.nextNode(),n++)}return z.currentNode=Y,i}p(t){let e=0;for(let o of this._$AV)o!==void 0&&(o.strings!==void 0?(o._$AI(t,o,e),e+=o.strings.length-2):o._$AI(t[e])),e++}},Q=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,o,i){this.type=2,this._$AH=x,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=o,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=q(this,t,e),ne(t)?t===x||t==null||t===""?(this._$AH!==x&&this._$AR(),this._$AH=x):t!==this._$AH&&t!==O&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):mt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==x&&ne(this._$AH)?this._$AA.nextSibling.data=t:this.T(Y.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:o}=t,i=typeof o=="number"?this._$AC(t):(o.el===void 0&&(o.el=ae.createElement(gt(o.h,o.h[0]),this.options)),o);if(this._$AH?._$AD===i)this._$AH.p(e);else{let s=new we(i,this),n=s.u(this.options);s.p(e),this.T(n),this._$AH=s}}_$AC(t){let e=ut.get(t.strings);return e===void 0&&ut.set(t.strings,e=new ae(t)),e}k(t){Ve(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,o,i=0;for(let s of t)i===e.length?e.push(o=new r(this.O(se()),this.O(se()),this,this.options)):o=e[i],o._$AI(s),i++;i<e.length&&(this._$AR(o&&o._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let o=at(t).nextSibling;at(t).remove(),t=o}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},W=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,o,i,s){this.type=1,this._$AH=x,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=s,o.length>2||o[0]!==""||o[1]!==""?(this._$AH=Array(o.length-1).fill(new String),this.strings=o):this._$AH=x}_$AI(t,e=this,o,i){let s=this.strings,n=!1;if(s===void 0)t=q(this,t,e,0),n=!ne(t)||t!==this._$AH&&t!==O,n&&(this._$AH=t);else{let a=t,c,p;for(t=s[0],c=0;c<s.length-1;c++)p=q(this,a[o+c],e,c),p===O&&(p=this._$AH[c]),n||=!ne(p)||p!==this._$AH[c],p===x?t=x:t!==x&&(t+=(p??"")+s[c+1]),this._$AH[c]=p}n&&!i&&this.j(t)}j(t){t===x?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},xe=class extends W{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===x?void 0:t}},ke=class extends W{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==x)}},$e=class extends W{constructor(t,e,o,i,s){super(t,e,o,i,s),this.type=5}_$AI(t,e=this){if((t=q(this,t,e,0)??x)===O)return;let o=this._$AH,i=t===x&&o!==x||t.capture!==o.capture||t.once!==o.once||t.passive!==o.passive,s=t!==x&&(o===x||i);i&&this.element.removeEventListener(this.name,this,o),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Se=class{constructor(t,e,o){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=o}get _$AU(){return this._$AM._$AU}_$AI(t){q(this,t)}},vt={M:Ne,P:F,A:Fe,C:1,L:yt,R:we,D:mt,V:q,I:Q,H:W,N:ke,U:$e,B:xe,F:Se},to=He.litHtmlPolyfillSupport;to?.(ae,Q),(He.litHtmlVersions??=[]).push("3.3.3");var bt=(r,t,e)=>{let o=e?.renderBefore??t,i=o._$litPart$;if(i===void 0){let s=e?.renderBefore??null;o._$litPart$=i=new Q(t.insertBefore(se(),s),s,void 0,e??{})}return i._$AI(r),i};var Be=globalThis,V=class extends N{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=bt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return O}};V._$litElement$=!0,V.finalized=!0,Be.litElementHydrateSupport?.({LitElement:V});var oo=Be.litElementPolyfillSupport;oo?.({LitElement:V});(Be.litElementVersions??=[]).push("4.2.2");var Ae={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},_e=r=>(...t)=>({_$litDirective$:r,values:t}),Z=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,o){this._$Ct=t,this._$AM=e,this._$Ci=o}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var le=_e(class extends Z{constructor(r){if(super(r),r.type!==Ae.ATTRIBUTE||r.name!=="class"||r.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(r){return" "+Object.keys(r).filter(t=>r[t]).join(" ")+" "}update(r,[t]){if(this.st===void 0){this.st=new Set,r.strings!==void 0&&(this.nt=new Set(r.strings.join(" ").split(/\s/).filter(o=>o!=="")));for(let o in t)t[o]&&!this.nt?.has(o)&&this.st.add(o);return this.render(t)}let e=r.element.classList;for(let o of this.st)o in t||(e.remove(o),this.st.delete(o));for(let o in t){let i=!!t[o];i===this.st.has(o)||this.nt?.has(o)||(i?(e.add(o),this.st.add(o)):(e.remove(o),this.st.delete(o)))}return O}});var{I:io}=vt,wt=r=>r;var xt=()=>document.createComment(""),X=(r,t,e)=>{let o=r._$AA.parentNode,i=t===void 0?r._$AB:t._$AA;if(e===void 0){let s=o.insertBefore(xt(),i),n=o.insertBefore(xt(),i);e=new io(s,n,r,r.options)}else{let s=e._$AB.nextSibling,n=e._$AM,a=n!==r;if(a){let c;e._$AQ?.(r),e._$AM=r,e._$AP!==void 0&&(c=r._$AU)!==n._$AU&&e._$AP(c)}if(s!==i||a){let c=e._$AA;for(;c!==s;){let p=wt(c).nextSibling;wt(o).insertBefore(c,i),c=p}}}return e},K=(r,t,e=r)=>(r._$AI(t,e),r),ro={},kt=(r,t=ro)=>r._$AH=t,$t=r=>r._$AH,Te=r=>{r._$AR(),r._$AA.remove()};var St=(r,t,e)=>{let o=new Map;for(let i=t;i<=e;i++)o.set(r[i],i);return o},At=_e(class extends Z{constructor(r){if(super(r),r.type!==Ae.CHILD)throw Error("repeat() can only be used in text expressions")}dt(r,t,e){let o;e===void 0?e=t:t!==void 0&&(o=t);let i=[],s=[],n=0;for(let a of r)i[n]=o?o(a,n):n,s[n]=e(a,n),n++;return{values:s,keys:i}}render(r,t,e){return this.dt(r,t,e).values}update(r,[t,e,o]){let i=$t(r),{values:s,keys:n}=this.dt(t,e,o);if(!Array.isArray(i))return this.ut=n,s;let a=this.ut??=[],c=[],p,u,h=0,$=i.length-1,g=0,v=s.length-1;for(;h<=$&&g<=v;)if(i[h]===null)h++;else if(i[$]===null)$--;else if(a[h]===n[g])c[g]=K(i[h],s[g]),h++,g++;else if(a[$]===n[v])c[v]=K(i[$],s[v]),$--,v--;else if(a[h]===n[v])c[v]=K(i[h],s[v]),X(r,c[v+1],i[h]),h++,v--;else if(a[$]===n[g])c[g]=K(i[$],s[g]),X(r,i[h],i[$]),$--,g++;else if(p===void 0&&(p=St(n,g,v),u=St(a,h,$)),p.has(a[h]))if(p.has(a[$])){let m=u.get(n[g]),T=m!==void 0?i[m]:null;if(T===null){let H=X(r,i[h]);K(H,s[g]),c[g]=H}else c[g]=K(T,s[g]),X(r,i[h],T),i[m]=null;g++}else Te(i[$]),$--;else Te(i[h]),h++;for(;g<=v;){let m=X(r,c[v+1]);K(m,s[g]),c[g++]=m}for(;h<=$;){let m=i[h++];m!==null&&Te(m)}return this.ut=n,kt(r,c),O}});var ce={logo:{d:"M97.2 0L68.6 28.6L68.6 69.6A10 10 0 0 1 56.8 79.5L24.7 73.8L0 98.5L55.9 108.4A35.2 35.2 0 0 0 97.2 73.7ZM110.3 0L138.9 28.6L138.9 69.6A10 10 0 0 0 150.7 79.5L182.8 73.8L207.5 98.5L151.6 108.4A35.2 35.2 0 0 1 110.3 73.7ZM97.2 231.7L68.6 203.1L68.6 162.1A10 10 0 0 0 56.8 152.3L24.7 157.9L0 133.2L55.9 123.4A35.2 35.2 0 0 1 97.2 158ZM110.3 231.7L138.9 203.1L138.9 162.1A10 10 0 0 1 150.7 152.3L182.8 157.9L207.5 133.2L151.6 123.4A35.2 35.2 0 0 0 110.3 158Z",fill:!0,box:"0 0 207.5 231.7"},close:{d:"M6 6l12 12M18 6L6 18",fill:!1},minimize:{d:"M6 12h12",fill:!1},send:{d:"M12 19V5M5 12l7-7 7 7",fill:!1},stop:{d:"M7 7h10v10H7z",fill:!0}};var Ce="kora.v1",Ee="kora.ui",je="open";var so=/\b(demo|book|trial)\b/i,no="You can book a demo any time with the Book a demo button at the top of this panel. (This is a placeholder reply: the Kora backend is not connected yet.)",ao="Thanks for your question. This is a placeholder reply: the Kora backend is not connected yet, so I can't answer questions about KEBS.AI. You can book a demo with the button above and our team will help.",lo=(r,t)=>new Promise(e=>{if(r<=0||t.aborted)return e();let o=setTimeout(e,r);t.addEventListener("abort",()=>{clearTimeout(o),e()},{once:!0})});function ze(r={}){let t=r.delayMs??30;return{async*reply(e,o){let s=(so.test(e.text)?no:ao).split(" ");for(let[n,a]of s.entries()){if(await lo(t,o),o.aborted)return;yield n===0?a:` ${a}`}}}}var _t=()=>typeof RTCPeerConnection<"u"&&typeof navigator<"u"&&typeof navigator.mediaDevices?.getUserMedia=="function",co=(r,t)=>new Promise(e=>{if(r.iceGatheringState==="complete")return e();let o=()=>{r.removeEventListener("icegatheringstatechange",i),clearTimeout(s),e()},i=()=>{r.iceGatheringState==="complete"&&o()},s=setTimeout(o,t);r.addEventListener("icegatheringstatechange",i)});function Tt(r){let{backend:t,audio:e,onState:o}=r,i=null,s=null,n=null,a="idle",c,p=(m,T)=>{a=m,o(m,T)},u=()=>{clearTimeout(c),document.removeEventListener("visibilitychange",h),s?.getTracks().forEach(m=>m.stop()),s=null,e.srcObject=null,i&&(i.onconnectionstatechange=null,i.close()),i=null};function h(){clearTimeout(c);let m=document.visibilityState==="hidden";s?.getAudioTracks().forEach(T=>{T.enabled=!m}),m&&(c=setTimeout(()=>{g()},12e4))}async function $(){if(!(a!=="idle"&&a!=="failed")){p("connecting");try{s=await navigator.mediaDevices.getUserMedia({audio:!0})}catch{return u(),p("failed","mic")}try{let m=new RTCPeerConnection;i=m,m.ontrack=f=>{e.srcObject=f.streams[0]??new MediaStream([f.track]),e.play().catch(()=>{})};for(let f of s.getTracks())m.addTrack(f,s);m.createDataChannel("oai-events"),await m.setLocalDescription(await m.createOffer()),await co(m,2500);let T=m.localDescription?.sdp;if(!T)throw new Error("no offer");let H=await t.voiceStart(T,r.context());n=H.voiceSessionId,await m.setRemoteDescription({type:"answer",sdp:H.sdp}),await new Promise((f,_)=>{let S=setTimeout(()=>_(new Error("timeout")),12e3);m.onconnectionstatechange=()=>{m.connectionState==="connected"&&(clearTimeout(S),f()),m.connectionState==="failed"&&(clearTimeout(S),_(new Error("failed")))},m.connectionState==="connected"&&(clearTimeout(S),f())}),m.onconnectionstatechange=()=>{(m.connectionState==="failed"||m.connectionState==="closed")&&g("lost")},document.addEventListener("visibilitychange",h),p("live")}catch{let m=n;n=null,u(),m&&t.voiceEnd(m).catch(()=>{}),p("failed","connect")}}}async function g(m){if(a==="idle")return;let T=n;n=null,u(),p(m==="lost"?"failed":"idle",m),T&&await t.voiceEnd(T,!0).catch(()=>{})}return{start:$,end:g,setMuted:m=>s?.getAudioTracks().forEach(T=>{T.enabled=!m}),get state(){return a},destroy:()=>{g()}}}var Ct=`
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
`;var Et=Oe`
  :host {
    all: initial;
    ${ye(Ct)}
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
  .chip:hover:not(:disabled) {
    background: var(--kora-tint);
    border-color: var(--kora-primary);
  }
  .chip:disabled {
    opacity: 0.5;
    cursor: default;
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

  /* The tour plays in a layer of its own over the page, outside the panel: a dimmed backdrop and a card as wide as the picture. A wide, tall window keeps the docked panel in
     its column (above the backdrop) and centres the card in the rest; a smaller one gives the card the whole window and hides the panel until the tour is over. */
  .stage {
    position: fixed;
    inset: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: var(--stage-pad-v) 16px;
    background: rgba(8, 24, 30, 0.6);
    --stage-pad-v: 12px;
    --voice-chrome: 0px;
  }
  /* While a call is on and the panel is hidden, its status bar sits under the tour's buttons and the picture gives it room. */
  .stage.call {
    --voice-chrome: 64px;
  }
  .stage-card {
    position: relative;
    display: flex;
    flex-direction: column;
    max-width: 100%;
    max-height: 100%;
    overflow-x: hidden;
    overflow-y: auto;
    background: var(--kora-surface-alt);
    border: 1px solid var(--kora-border);
    border-radius: 16px;
    box-shadow: var(--kora-shadow);
  }
  /* The card is as wide as the picture: what the call adds wraps inside that width and never makes the card wider. */
  .stage-voice {
    flex: none;
    width: 0;
    min-width: 100%;
  }
  /* The notice that asks before a call is a dialog over the top of the picture, so the picture does not change size while the visitor decides. */
  .stage-voice.notice {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    width: auto;
    min-width: 0;
  }
  .stage-voice .voice-notice {
    margin: 0;
    box-shadow: var(--kora-shadow);
  }
  .panel {
    position: relative;
    z-index: 2;
  }
  @media (min-width: 900px) {
    .stage {
      padding-right: calc(380px + 16px + 16px + 16px);
    }
  }
  @media (max-width: 899px) {
    .stage {
      --stage-pad-v: 8px;
      padding: 8px;
    }
    .stage-card {
      border-radius: 12px;
    }
    .panel.touring {
      display: none;
    }
  }
  @media (max-width: 640px) {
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
`;var Pe="kora-widget",ho=48,po="(max-width: 899px)",uo=16,mo=12,Pt=8,fo=428,go=100,yo=180,vo=700;function bo(r){if(!r)return null;if(r.saveData===!0||r.effectiveType==="slow-2g"||r.effectiveType==="2g")return{width:360,height:480};if(typeof r.downlink=="number"&&r.downlink>0){if(r.downlink<3)return{width:640,height:400};if(r.downlink<6)return{width:1024,height:576}}return r.effectiveType==="3g"?{width:640,height:400}:null}var wo={d:"M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM19 11a7 7 0 0 1-14 0M12 18v3",fill:!1},de=(r,t=20)=>k`<svg viewBox=${r.box??"0 0 24 24"} width=${t} height=${t} aria-hidden="true" focusable="false">
    <path
      d=${r.d}
      fill=${r.fill?"currentColor":"none"}
      stroke=${r.fill?"none":"currentColor"}
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    ></path>
  </svg>`;function xo(r,t=document.baseURI){let e=r.path;if(typeof e!="string"||!e.startsWith("/")||e.startsWith("//")||e.includes("\\"))return null;try{let o=new URL(e,t);return o.origin===new URL(t).origin?o.href:null}catch{return null}}var Re=class extends V{constructor(){super();this.responder=ze();this.backend=null;this.actions=null;this.onClose=()=>{};this.context={};this.voice=null;this.demo=null;this.nextId=1;this.controller=null;this.stickToBottom=!0;this.sessionStarted=!1;this.onVisible=()=>{document.visibilityState==="visible"&&this.syncFromServer()};this.compactQuery=null;this.onCompactChange=()=>{this.compact=this.compactQuery?.matches===!0};this.onVoiceState=(e,o)=>{this.voiceState=e,this.voiceFailure=o??"",this.demo?.setVoice(e==="live"||e==="connecting"),clearInterval(this.poll),e==="live"?(this.announcement=l.voiceListening,this.poll=setInterval(()=>{this.syncFromServer()},2e3)):(e==="idle"||e==="failed")&&(this.muted=!1,this.syncFromServer())};this.open=!1,this.demoUrl="/demo/",this.demoMode=!0,this.messages=[{id:0,role:"kora",text:l.greeting}],this.draft="",this.busy=!1,this.announcement="",this.chips=null,this.status="",this.sessionFailed=!1,this.challenge="off",this.challengeFailed=!1,this.confirmingDelete=!1,this.noticeOpen=!1,this.voiceState="idle",this.voiceFailure="",this.consenting=!1,this.muted=!1,this.memoryOffer=null,this.memoryPanel=null,this.demoActive=!1,this.tourOver=!1,this.compact=!1}static{this.properties={open:{type:Boolean,reflect:!0},demoUrl:{type:String},demoMode:{type:Boolean},messages:{state:!0},draft:{state:!0},busy:{state:!0},announcement:{state:!0},chips:{state:!0},status:{state:!0},sessionFailed:{state:!0},challenge:{state:!0},challengeFailed:{state:!0},confirmingDelete:{state:!0},noticeOpen:{state:!0},voiceState:{state:!0},voiceFailure:{state:!0},consenting:{state:!0},muted:{state:!0},memoryOffer:{state:!0},memoryPanel:{state:!0},demoActive:{state:!0},tourOver:{state:!0},compact:{state:!0}}}static{this.styles=Et}get touring(){return this.demoActive&&!this.tourOver}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this.onVisible),this.compactQuery=globalThis.matchMedia?.(po)??null,this.compactQuery?.addEventListener?.("change",this.onCompactChange),this.onCompactChange()}disconnectedCallback(){document.removeEventListener("visibilitychange",this.onVisible),this.compactQuery?.removeEventListener?.("change",this.onCompactChange),clearInterval(this.poll),this.voice?.destroy(),this.controller?.abort(),this.demo?.destroy(),this.backend?.destroy(),this.actions?.destroy?.(),super.disconnectedCallback()}async focusComposer(){await this.updateComplete,this.renderRoot.querySelector("textarea")?.focus()}updated(e){e.has("open")&&this.open&&(this.focusComposer(),this.startSession());let o=this.renderRoot.querySelector(".log");o&&(e.has("messages")||e.has("chips"))&&this.stickToBottom&&(o.scrollTop=o.scrollHeight);let i=this.renderRoot.querySelector("textarea");i&&(i.style.height="auto",i.style.height=`${Math.min(i.scrollHeight,140)}px`)}fromServer(e){return{id:this.nextId++,serverId:e.id,role:e.role==="user"?"visitor":"kora",text:e.text,sources:e.sources,outcome:e.outcome,rating:e.rating,reasoned:e.rating==="down"}}async startSession(e=!1){if(!(!this.backend||this.sessionStarted&&!e)){this.sessionStarted=!0,this.sessionFailed=!1;try{let o=await this.backend.start(this.context);if(this.memoryOffer=o.memoryOffer,o.messages.length){this.messages=o.messages.map(a=>this.fromServer(a));let n=[...o.messages].reverse().find(a=>a.role==="assistant");this.chips=n&&n.chips.length?n.chips:null}o.pendingActions.length&&await this.actions?.run(o.pendingActions,"now"),await this.actions?.onSession?.();let i=this.openFlag(),s=o.demo;s&&["starting","live","paused"].includes(s.state)&&!this.demo?this.attachDemo(s):!this.demo&&i&&(this.setOpenFlag(!1),this.requestClose())}catch(o){this.sessionStarted=!1,this.sessionFailed=!0,this.challengeFailed=o instanceof D||o instanceof U&&o.status===401}}}async openChallenge(){return this.challenge="checking",await this.updateComplete,this.renderRoot.querySelector(".challenge-box")}challengeInteractive(){this.challenge="interactive"}closeChallenge(){this.challenge="off"}async syncFromServer(){if(!this.backend||this.busy&&this.voiceState!=="live"||!this.sessionStarted||this.backend.chatId===null)return;let e=[...this.messages].reverse().find(o=>o.serverId)?.serverId;try{let o=await this.backend.chat(e),i=new Set(this.messages.map(n=>n.serverId)),s=o.messages.filter(n=>!i.has(n.id));s.length&&(this.messages=[...this.messages,...s.map(n=>this.fromServer(n))]),o.pendingActions.length&&await this.actions?.run(o.pendingActions,"now")}catch{}}collapse(){this.requestClose()}addNote(e){this.messages=[...this.messages,{id:this.nextId++,role:"kora",text:e}]}addLinks(e){let o=[...this.messages].reverse().find(s=>s.role==="kora");if(!o)return;let i=e.map((s,n)=>({id:`l${n}`,title:s.title,url:"",path:s.path}));this.messages=this.messages.map(s=>s.id===o.id?{...s,sources:[...s.sources??[],...i]}:s)}announce(e){this.announcement=e}async startDemo(e){try{await this.mountDemo((o,i)=>o.startDemo(i,e))}catch(o){o instanceof U&&o.status===404||this.backend?.patchAction(e.id,"failed").catch(()=>{}),this.addNote(l.demoFailed)}}async attachDemo(e){try{await this.mountDemo((o,i)=>o.attachDemo(i,e))}catch{this.setOpenFlag(!1)}}async mountDemo(e){if(!this.backend)return;this.demo?.destroy(),this.demo=null,this.demoActive=!0,this.tourOver=!1,await this.updateComplete;let o=this.renderRoot.querySelector(".demo-slot");try{if(!o)throw new Error("no slot");let i=await import("./demo-NRYRLHL2.js"),s=(globalThis.devicePixelRatio??1)>=1.5?2:1;this.demo=await e(i,{backend:this.backend,slot:o,dpr:s,fit:this.tourFit(),reduced:globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches===!0,runAction:n=>{this.actions?.run([n],"after-done")},onEnded:()=>{this.tourOver=!0,this.setOpenFlag(!1),this.syncFromServer()},onClosed:()=>{this.demo=null,this.demoActive=!1,this.setOpenFlag(!1)}}),this.setOpenFlag(!0),this.demo?.setVoice(this.voiceState==="live"||this.voiceState==="connecting")}catch(i){throw this.demo=null,this.demoActive=!1,i}}tourFit(){let e=globalThis.innerWidth||0,o=globalThis.innerHeight||0,i=this.compactQuery?.matches===!0,s=i?e-2*Pt-2:e-uo-fo-2,n=o-2*(i?Pt:mo)-(i&&e<vo?yo:go),a=bo(globalThis.navigator?.connection);return{width:Math.max(0,Math.floor(a?Math.min(s,a.width):s)),height:Math.max(0,Math.floor(a?Math.min(n,a.height):n))}}openFlag(){try{return globalThis.localStorage.getItem(Ee)===je}catch{return!1}}setOpenFlag(e){if(this.backend)try{e?globalThis.localStorage.setItem(Ee,je):this.openFlag()&&globalThis.localStorage.removeItem(Ee)}catch{}}endDemo(){let e=this.demo;this.setOpenFlag(!1),e&&(this.demo=null,this.demoActive=!1,e.stop().catch(()=>{}).finally(()=>e.destroy()))}async startCall(){if(this.consenting=!1,!this.backend)return;await this.startSession();let e=this.renderRoot.querySelector("audio");e&&(this.voice??=Tt({backend:this.backend,audio:e,context:()=>this.context,onState:this.onVoiceState}),await this.voice.start())}toggleMute(){this.muted=!this.muted,this.voice?.setMuted(this.muted)}setReply(e,o){this.messages=this.messages.map(i=>i.id===e?{...i,...o}:i)}async send(e){let o=e.trim();if(o===""||this.busy||this.touring)return;this.backend&&(this.sessionFailed||!this.sessionStarted)&&await this.startSession(!0),this.memoryOffer=null,this.memoryPanel=null;let i=this.messages,s={id:this.nextId++,role:"kora",text:""};this.messages=[...i,{id:this.nextId++,role:"visitor",text:o},s],this.draft="",this.chips=[],this.busy=!0,this.status="",this.announcement=l.replying,this.stickToBottom=!0;let n=new AbortController;this.controller=n;let a="",c="",p=[];try{for await(let u of this.responder.reply({text:o,history:i,context:this.context},n.signal))typeof u=="string"?(a+=u,this.status="",this.setReply(s.id,{text:a})):(p=this.handleEvent(u,s.id,p),u.type==="error"&&(c=u.code));if(a===""){let u=n.signal.aborted,h=u?l.stopped:c==="TIMEOUT"?l.timeout:l.replyFailed;this.setReply(s.id,{text:h,failed:!u}),a=h}else p.length&&await this.actions?.run(p,"after-done")}catch(u){if(n.signal.aborted)a===""&&(this.setReply(s.id,{text:l.stopped}),a=l.stopped);else{let h=u instanceof U&&u.code==="TURN_IN_PROGRESS";this.setReply(s.id,{text:h?l.busyTurn:l.replyFailed,failed:!0}),a=h?l.busyTurn:l.replyFailed}}finally{this.announcement=a,this.busy=!1,this.status="",this.controller=null}this.focusComposer()}handleEvent(e,o,i){switch(e.type){case"status":return this.status=l.status[e.phase]??"",i;case"sources":return this.setReply(o,{sources:e.sources}),i;case"chips":return this.chips=e.chips,i;case"actions":return this.actions?.run(e.actions,"now"),e.actions;case"done":return this.setReply(o,{serverId:e.messageId,outcome:e.outcome}),i;case"error":return i;default:return i}}stop(){this.controller?.abort()}requestClose(){this.endDemo(),this.open=!1,this.onClose()}async forget(){this.confirmingDelete=!1,this.controller?.abort();try{await this.backend?.forget()}catch{}this.messages=[{id:this.nextId++,role:"kora",text:l.greeting}],this.chips=null,this.announcement=l.forgotten,this.sessionStarted=!1,await this.startSession()}topics(e){return new Intl.ListFormat("en").format([...new Set([...e.pages.map(o=>o.title),...e.modules])].slice(0,3))}async remember(e){let o=this.memoryOffer;try{let i=await this.backend?.memory(e);this.memoryPanel=this.memoryPanel&&i?i:null,o&&(this.memoryOffer=null,this.addNote(e==="yes"?l.memoryOn:l.memoryOff))}catch{}}async toggleMemoryPanel(){if(this.memoryPanel){this.memoryPanel=null;return}try{this.memoryPanel=await this.backend?.memory("read")??null}catch{}}async notYou(){this.controller?.abort(),this.backend?.notYou(),this.memoryOffer=null,this.memoryPanel=null,this.messages=[{id:this.nextId++,role:"kora",text:l.greeting}],this.chips=null,this.sessionStarted=!1,await this.startSession()}renderMemory(){if(!this.backend)return x;let e=(a,c,p)=>k`<button class=${a} type="button" @click=${p}>${c}</button>`,o=this.memoryOffer;if(o&&!this.memoryPanel&&this.messages.length===1&&!this.busy&&this.voiceState==="idle")return k`<div class="memory" role="group" aria-label=${l.memoryLabel}>
        <p>${l.memoryWelcome.replace("{topics}",this.topics(o))}</p>
        <div>${e("primary",l.memoryYes,()=>{this.remember("yes")})} ${e("link",l.memoryFresh,()=>{this.remember("no")})}
        ${e("link",l.memoryForgetMe,()=>{this.forget()})} ${e("link",l.notYou,()=>{this.notYou()})}</div>
      </div>`;let i=this.memoryPanel;if(!i)return x;let s=i.profile,n=i.state==="off"?[l.memoryIsOff]:s&&(s.pages.length||s.modules.length)?[`${l.memoryLooked}: ${this.topics(s)}.`,l.memoryStat.replace("{stage}",l.memoryStage[s.stage]).replace("{visits}",String(s.visits))]:[l.memoryNone];return k`<div class="memory" role="group" aria-label=${l.memoryLabel}>
      ${n.map(a=>k`<p>${a}</p>`)}
      <div>${i.state==="none"?x:k`${i.state==="off"?e("primary",l.memoryTurnOn,()=>{this.remember("yes")}):k`${e("link",l.memoryForgetThis,()=>{this.remember("clear")})} ${e("link",l.memoryTurnOff,()=>{this.remember("no")})}`}`}
      ${e("link",l.notYou,()=>{this.notYou()})}</div>
    </div>`}onPanelKeydown(e){e.key==="Escape"&&(e.stopPropagation(),this.requestClose())}onComposerKeydown(e){e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),this.send(this.draft))}onLogScroll(e){let o=e.currentTarget;this.stickToBottom=o.scrollHeight-o.scrollTop-o.clientHeight<ho}renderSources(e){let o=(e.sources??[]).map(i=>({s:i,href:xo(i)})).filter(i=>i.href!==null);return o.length?k`<ul class="sources" aria-label=${l.sourcesLabel}>
      ${o.map(({s:i,href:s})=>k`<li><a href=${s}>${i.title}</a></li>`)}
    </ul>`:x}async rate(e,o,i){if(!this.backend||!e.serverId)return;let s={rating:e.rating,reasoned:e.reasoned};this.setReply(e.id,{rating:o,reasoned:o==="up"||i!==void 0});try{await this.backend.rate(e.serverId,o,i),(o==="up"||i!==void 0)&&(this.announcement=l.thanks)}catch{this.setReply(e.id,s)}}renderRate(e){if(!this.backend||e.role!=="kora"||!e.serverId||!e.outcome||e.failed)return x;let o=(i,s)=>k`<button type="button" aria-pressed=${e.rating===i} @click=${()=>{this.rate(e,i)}}>${s}</button>`;return k`<div class="rate" role="group" aria-label=${l.rateLabel}>${o("up",l.rateUp)}${o("down",l.rateDown)}</div>
      ${e.rating==="down"&&!e.reasoned?k`<div class="rate" role="group" aria-label=${l.reasonLabel}>${l.reasons.map(([i,s])=>k`<button type="button" @click=${()=>{this.rate(e,"down",i)}}>${s}</button>`)}</div>`:x}`}renderMessage(e){let o=e.text===""&&this.busy;return k`<div class=${le({message:!0,[e.role]:!0,failed:e.failed===!0})}>
      <span class="sr-only">${e.role==="visitor"?l.visitorSaid:l.koraSaid} </span>
      ${o?k`${this.status?k`<span class="status">${this.status}</span>`:x}<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>`:k`<span class="text">${e.text}</span>`}
      ${this.renderSources(e)}${this.renderRate(e)}
    </div>`}renderChips(){if(this.busy)return x;let o=this.messages.length===1&&this.chips===null?l.chips:this.chips;return!o||!o.length?x:k`<ul class="chips" aria-label=${l.chipsLabel}>
      ${o.map(i=>k`<li><button class="chip" type="button" ?disabled=${this.touring} @click=${()=>{this.send(i)}}>${i}</button></li>`)}
    </ul>`}renderVoice(){if(!this.backend)return x;if(this.consenting)return k`<div class="voice-notice" role="group" aria-label=${l.voiceTitle}>
        <p>${l.voiceNotice}</p>
        <div><button class="primary" type="button" @click=${()=>{this.startCall()}}>${l.voiceStart}</button>
        <button class="link" type="button" @click=${()=>this.consenting=!1}>${l.voiceCancel}</button></div>
      </div>`;if(this.voiceState==="connecting")return k`<p class="voice-bar" role="status">${l.voiceConnecting}</p>`;if(this.voiceState==="live")return k`<div class="voice-bar" role="group" aria-label=${l.voiceListening}>
        <span class="live-dot" aria-hidden="true"></span><span>${l.voiceListening}</span>
        <button class="link" type="button" aria-pressed=${this.muted?"true":"false"} @click=${this.toggleMute}>${this.muted?l.unmute:l.mute}</button>
        <button class="link end" type="button" @click=${()=>{this.voice?.end()}}>${l.endCall}</button>
      </div>`;if(this.voiceState==="failed"){let e=this.voiceFailure==="mic"?l.voiceMic:this.voiceFailure==="lost"?l.voiceLost:l.voiceConnect;return k`<p class="voice-bar error" role="alert">${e}</p>`}return x}renderFooter(){return k`<div class="foot">
      <button class="link note-toggle" type="button" aria-expanded=${this.noticeOpen?"true":"false"} aria-controls="kora-notice" @click=${()=>this.noticeOpen=!this.noticeOpen}>
        ${l.noticeShort}
      </button>
      ${this.backend?this.confirmingDelete?k`<p class="confirm" role="alert">
              ${l.forgetConfirm}
              <button class="link" type="button" @click=${()=>{this.forget()}}>${l.forgetYes}</button>
              <button class="link" type="button" @click=${()=>this.confirmingDelete=!1}>${l.forgetNo}</button>
            </p>`:k`<span class="foot-links"><button class="link" type="button" @click=${()=>this.confirmingDelete=!0}>${l.forget}</button>
            <button class="link" type="button" aria-expanded=${this.memoryPanel?"true":"false"} @click=${()=>{this.toggleMemoryPanel()}}>${l.memoryLabel}</button></span>`:x}
      <p class="notice" id="kora-notice" ?hidden=${!this.noticeOpen}>${this.backend?l.notice:l.demoNotice}</p>
    </div>`}render(){let e=this.touring,o=this.draft.trim()!==""&&!this.busy&&!e,i=this.demoActive&&this.compact;return k`
      ${this.demoActive?k`<div class=${le({stage:!0,call:i&&!this.consenting&&this.voiceState!=="idle"})}><div class="stage-card"><div class="demo-slot"></div>${i?k`<div class=${le({"stage-voice":!0,notice:this.consenting})}>${this.renderVoice()}</div>`:x}</div></div>`:x}
      <section
        class=${le({panel:!0,touring:this.demoActive})}
        role="dialog"
        aria-modal="false"
        aria-label=${l.dialogLabel}
        @keydown=${this.onPanelKeydown}
      >
        <div class="head">
          <div class="title">
            <span class="logo" aria-hidden="true">${de(ce.logo,16)}</span>
            <h2>${l.title}</h2>
            <span class="badge">${l.badge}</span>
          </div>
          <div class="actions">
            <a class="demo" href=${this.demoUrl}>${l.bookDemo}</a>
            <button class="icon-button" type="button" aria-label=${l.close} @click=${this.requestClose}>
              ${de(ce.close)}
            </button>
          </div>
        </div>
        ${this.demoMode?k`<p class="banner">${l.demoMode}</p>`:x}
        ${this.sessionFailed?k`<p class="banner error" role="alert">
              ${this.challengeFailed?l.challengeFailed:l.sessionFailed} <button class="link" type="button" @click=${()=>{this.startSession(!0)}}>${l.retry}</button>
            </p>`:x}
        ${this.challenge==="off"?x:k`<div class="challenge" role="status">
              <p>${this.challenge==="interactive"?l.challengeInteractive:l.challengeChecking}</p>
              <div class=${this.challenge==="interactive"?"challenge-box seen":"challenge-box"}></div>
            </div>`}
        <div class="log" role="log" aria-live="off" aria-busy=${this.busy?"true":"false"} @scroll=${this.onLogScroll}>
          ${At(this.messages,s=>s.id,s=>this.renderMessage(s))} ${this.renderChips()}
        </div>
        <div class="sr-only" role="status" aria-live="polite">${this.announcement}</div>
        <audio hidden></audio>
        ${i?x:this.renderVoice()}
        ${this.renderMemory()}
        <form
          @submit=${s=>{s.preventDefault(),this.send(this.draft)}}
        >
          <textarea
            rows="1"
            aria-label=${l.composerLabel}
            placeholder=${e?l.onTour:this.voiceState==="live"?l.onCall:l.composerPlaceholder}
            ?disabled=${e||this.voiceState==="live"||this.voiceState==="connecting"}
            .value=${this.draft}
            @input=${s=>this.draft=s.target.value}
            @keydown=${this.onComposerKeydown}
          ></textarea>
          ${this.backend&&_t()&&this.voiceState!=="live"&&this.voiceState!=="connecting"?k`<button class="mic" type="button" aria-label=${l.talk} @click=${()=>this.consenting=!0}>${de(wo)}</button>`:x}
          ${this.busy?k`<button class="send" type="button" aria-label=${l.stop} @click=${this.stop}>
                ${de(ce.stop)}
              </button>`:k`<button class="send" type="submit" aria-label=${l.send} ?disabled=${!o}>
                ${de(ce.send)}
              </button>`}
        </form>
        ${this.renderFooter()}
      </section>
    `}};customElements.get(Pe)||customElements.define(Pe,Re);var ko=r=>typeof r=="object"&&r!==null&&typeof r.visitorId=="string"&&(r.chatId===null||typeof r.chatId=="string");function Rt(r=()=>window.localStorage){let t=null,e=!0;return{get persistent(){return e},read(){try{let o=r().getItem(Ce);if(o===null)return t;let i=JSON.parse(o);return ko(i)?i:t}catch{return e=!1,t}},write(o){t=o;try{r().setItem(Ce,JSON.stringify(o))}catch{e=!1}},clear(){t=null;try{r().removeItem(Ce)}catch{e=!1}}}}function zi(r,t){let e=document.createElement(Pe);if(e.demoUrl=me(t.demoUrl,document.baseURI)??new URL("/demo/",document.baseURI).href,e.onClose=t.onClose,e.context=t.context??{},t.responder)e.responder=t.responder,e.demoMode=!1;else if(me(t.apiUrl,document.baseURI)){let o=me(t.apiUrl,document.baseURI),i={open:()=>e.openChallenge(),interactive:()=>e.challengeInteractive(),close:()=>e.closeChallenge()},s=We({apiUrl:o,store:Rt(),botChallenge:Je({apiUrl:o,box:i})});e.backend=s,e.responder=Ge(s),e.demoMode=!1;let n=et({backend:s,announce:a=>e.announce(a),note:a=>e.addNote(a),offer:a=>e.addLinks(a),afterPrefill:()=>e.collapse()});e.actions=tt(n,a=>{e.startDemo(a)})}return r.append(e),{open:()=>{e.open=!0},close:()=>{e.open=!1},destroy:()=>{e.remove()},setContext:o=>{e.context=o}}}export{Re as KoraWidget,ze as createPlaceholderResponder,zi as mount};
