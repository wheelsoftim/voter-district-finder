const TEMPLATE = String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Alaska Voter District Finder</title>
<meta name="description" content="Find your Alaska State House, State Senate, local Assembly, U.S. Congress, and Governor seat holders by address, with district outlines and official contact info.">
<link rel="manifest" href="/vote/manifest.json"><link rel="icon" href="/vote/icon.svg"><link rel="apple-touch-icon" href="/vote/icon.svg">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="My Districts"><meta name="theme-color" content="#0f1720">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>
:root{--bg:#f3f1ea;--card:#fffdf8;--ink:#15202b;--mut:#5b6773;--line:#e1dcd0;--acc:#1e5a8a;--acc2:#e7f0f8;--gold:#9a6b12;--goldbg:#fdf4dc;--shadow:0 1px 2px rgba(0,0,0,.05),0 8px 24px rgba(15,28,42,.08)}
@media(prefers-color-scheme:dark){:root{--bg:#0f1720;--card:#17222e;--ink:#eaf0f6;--mut:#97a6b5;--line:#263545;--acc:#5aa4e0;--acc2:#192e42;--gold:#e5b84b;--goldbg:#2a2312;--shadow:0 1px 2px rgba(0,0,0,.4),0 8px 24px rgba(0,0,0,.35)}}
*{box-sizing:border-box}html,body{margin:0}body{background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:600px;margin:0 auto;padding:calc(20px + env(safe-area-inset-top)) 16px 48px}
h1{font:700 2rem/1.1 Fraunces,Georgia,serif;margin:8px 0 6px;letter-spacing:-.01em}
h2{font:600 1.12rem/1.25 Fraunces,Georgia,serif;margin:0}
.sub{color:var(--mut);margin:0 0 16px}
.chip{display:inline-flex;align-items:center;gap:6px;font-size:.8rem;font-weight:600;padding:4px 10px;border-radius:99px;background:var(--acc2);color:var(--acc)}
.search{position:relative}
.search input{width:100%;font:500 17px Inter,sans-serif;padding:15px 48px 15px 46px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);box-shadow:var(--shadow);outline:none}
.search input:focus{border-color:var(--acc)}
.search svg.ico{position:absolute;left:15px;top:50%;transform:translateY(-50%);color:var(--mut);pointer-events:none}
.search button.clr{position:absolute;right:10px;top:50%;transform:translateY(-50%);border:0;background:none;color:var(--mut);font-size:18px;padding:6px 10px;cursor:pointer}
#sug{position:absolute;left:0;right:0;top:calc(100% + 6px);background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);z-index:1000;overflow:hidden}
#sug button{display:block;width:100%;text-align:left;padding:12px 16px;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:15px Inter,sans-serif;cursor:pointer}
#sug button:first-child{border-top:0}#sug button:hover,#sug button.on{background:var(--acc2)}
.examples{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px;align-items:center;font-size:.84rem;color:var(--mut)}
.examples button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:99px;padding:4px 10px;font:600 .8rem Inter,sans-serif;cursor:pointer}
.examples button:hover{border-color:var(--acc);color:var(--acc)}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;margin:14px 0;box-shadow:var(--shadow)}
.hero{position:relative;border-radius:18px 18px 0 0;overflow:hidden;background:#cfd8e0;aspect-ratio:16/10;min-height:220px;margin:-16px -16px 14px}
#map{position:absolute;inset:0}
.tabs{position:absolute;right:10px;top:10px;z-index:600;display:flex;flex-wrap:wrap;gap:4px;background:rgba(15,23,32,.72);backdrop-filter:blur(6px);border-radius:99px;padding:3px}
.tabs button{border:0;background:none;color:#fff;font:600 12px Inter,sans-serif;padding:6px 11px;border-radius:99px;cursor:pointer}
.tabs button.on{background:#fff;color:#111}
.addr{font-weight:700;font-size:1.05rem}
.muted{color:var(--mut);font-size:.9rem}
.metaRow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}
.pill{display:inline-flex;align-items:center;gap:5px;font-size:.78rem;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--acc2);color:var(--acc)}
.pill.neutral{background:var(--line);color:var(--ink)}
.verify{display:inline-flex;align-items:center;justify-content:center;gap:6px;margin-top:12px;width:100%;padding:11px 14px;border-radius:12px;background:var(--acc2);color:var(--acc);font-weight:700;font-size:.92rem;text-decoration:none;border:1px solid transparent}
.verify:hover{border-color:var(--acc)}
.cardHead{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:2px}
.distTag{font-size:.82rem;font-weight:700;color:var(--acc)}
.member{padding:12px 0 2px;border-top:1px solid var(--line);margin-top:10px}
.member:first-of-type{margin-top:10px}
.mTop{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.mName{font-weight:700;font-size:1rem}
.mSub{color:var(--mut);font-size:.84rem;margin-top:2px}
.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.actions a{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:10px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:.84rem;font-weight:600;background:var(--card)}
.actions a:hover{border-color:var(--acc);color:var(--acc)}
.note{background:var(--goldbg);color:var(--gold);border-radius:10px;padding:8px 10px;font-size:.84rem;margin-top:8px;font-weight:500}
.err{color:var(--gold);font-weight:600}
.asof{font-size:.84rem;color:var(--mut);margin-top:18px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--card)}
.asof a{color:var(--acc);font-weight:600;text-decoration:none}.asof a:hover{text-decoration:underline}
.foot{color:var(--mut);font-size:.8rem;margin-top:18px;text-align:center;line-height:1.55}.foot a{color:inherit}
.skel{height:14px;border-radius:7px;background:linear-gradient(90deg,var(--line),var(--acc2),var(--line));background-size:200% 100%;animation:sk 1.2s infinite}@keyframes sk{to{background-position:-200% 0}}
[hidden]{display:none!important}
</style></head><body><wot-bar></wot-bar><main>
<span class="chip">🗳️ Alaska · Anchorage · Mat-Su · Statewide (2022 Districts)</span>
<h1>Who represents my address?</h1>
<p class="sub">Enter your Alaska street address to see your voting districts, election precinct, district map, and current officeholders with official contact links.</p>

<div class="search">
 <svg class="ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
 <input id="q" autocomplete="off" inputmode="search" placeholder="e.g. 632 W 6th Ave or 350 E Dahlia Ave" aria-label="Alaska street address">
 <button id="clr" class="clr" type="button" aria-label="Clear address" hidden>×</button>
 <div id="sug" hidden></div>
</div>
<div class="examples" id="ex">
 <span>Try:</span>
 <button type="button" data-q="632 W 6TH AVE">Midtown / Downtown Anchorage</button>
 <button type="button" data-q="12001 BUSINESS BLVD">Eagle River</button>
 <button type="button" data-q="350 E DAHLIA AVE">Palmer / Mat-Su</button>
</div>

<section id="out" hidden>
 <div class="card">
  <div class="hero">
   <div class="tabs" id="tabs" hidden></div>
   <div id="map"></div>
  </div>
  <div class="addr" id="addr"></div>
  <div class="metaRow" id="meta"></div>
  <a class="verify" href="https://www.elections.alaska.gov/" target="_blank" rel="noopener">Verify voter registration &amp; polling place at Alaska Division of Elections ↗</a>
 </div>
 <div id="cards"></div>
 <div class="asof" id="asof"></div>
</section>

<p class="foot"><b>For informational purposes only.</b> District lines and officeholders come from public GIS and official government rosters that may lag recent changes. Always confirm your ballot, precinct, and registration with the <a href="https://www.elections.alaska.gov/" target="_blank" rel="noopener">Alaska Division of Elections</a>.<br><br>No address queries are stored or logged on our servers. · A <a href="https://wheelsoftim.com/apps/#web-apps">Wheels of Tim</a> project · Also try the <a href="/trash">Anchorage Trash Tracker</a></p>
</main>
<script type="module" src="/vote/shared/bar.js"></script>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v===null?"":JSON.stringify(v))}catch(e){}}};

let pick=null,map=null,marker=null,polyLayer=null,timer=null,active=-1,items=[],boundaries={},curLayer="house";

$("#q").addEventListener("input",e=>{
  const v=e.target.value.trim();
  $("#clr").hidden=!v;
  clearTimeout(timer);
  if(v.length<3){$("#sug").hidden=true;return}
  timer=setTimeout(()=>doSuggest(v),220);
});

$("#clr").onclick=()=>{
  $("#q").value="";$("#clr").hidden=true;$("#sug").hidden=true;$("#out").hidden=true;
  store.set("vdf1",null);$("#q").focus();
};

$("#q").addEventListener("keydown",async e=>{
  if(e.key==="Escape"){$("#sug").hidden=true;return}
  const b=[...$("#sug").querySelectorAll("button[data-i]")];
  if(!$("#sug").hidden&&b.length&&(e.key==="ArrowDown"||e.key==="ArrowUp")){
    e.preventDefault();
    active=(active+(e.key==="ArrowDown"?1:-1)+b.length)%b.length;
    b.forEach((x,i)=>x.classList.toggle("on",i===active));
    return;
  }
  if(e.key==="Enter"){
    e.preventDefault();
    if(!$("#sug").hidden&&items.length){choose(items[active<0?0:active]);return}
    const v=$("#q").value.trim();
    if(v.length>=3){await doSuggest(v);if(items.length)choose(items[0])}
  }
});

$("#ex").addEventListener("click",async e=>{
  const btn=e.target.closest("button[data-q]");
  if(!btn)return;
  $("#q").value=btn.dataset.q;$("#clr").hidden=false;
  await doSuggest(btn.dataset.q);
  if(items.length)choose(items[0]);
});

async function doSuggest(v){
  try{items=await(await fetch("/vote/api/suggest?q="+encodeURIComponent(v))).json()}catch(e){items=[]}
  active=-1;
  const s=$("#sug");
  s.innerHTML=items.length
    ? items.map((a,i)=>'<button type="button" data-i="'+i+'">'+esc(a.label)+'</button>').join("")
    : '<button type="button" disabled>No Alaska address found. Try house number, street, and city (e.g. 800 Cushman St, Fairbanks).</button>';
  s.hidden=false;
  s.querySelectorAll("button[data-i]").forEach(b=>b.onclick=()=>choose(items[+b.dataset.i]));
}

async function choose(a){
  if(!a)return;
  $("#sug").hidden=true;$("#q").value=a.label;$("#clr").hidden=false;
  pick=a;store.set("vdf1",a);
  await resolve(a);
}

async function resolve(a){
  $("#out").hidden=false;
  $("#addr").textContent=a.label;
  $("#meta").innerHTML='<div class="skel" style="width:55%"></div>';
  $("#cards").innerHTML='<div class="card"><div class="skel" style="width:45%;height:20px;margin-bottom:10px"></div><div class="skel"></div></div>';
  $("#asof").innerHTML="";
  initMap(a);

  let data;
  try{
    data=await(await fetch("/vote/api/lookup?"+new URLSearchParams({lat:a.lat,lng:a.lng}))).json();
  }catch(e){
    data={error:"Could not reach the district lookup service. Please try again."};
  }
  if(data.error){
    $("#meta").innerHTML='<span class="err">'+esc(data.error)+'</span>';
    $("#cards").innerHTML="";$("#tabs").hidden=true;
    return;
  }

  const pills=[];
  if(data.districts?.house)pills.push('<span class="pill">AK House '+esc(data.districts.house)+'</span>');
  if(data.districts?.senate)pills.push('<span class="pill">AK Senate '+esc(data.districts.senate)+'</span>');
  if(data.districts?.assembly)pills.push('<span class="pill">'+esc(data.districts.assembly.label)+'</span>');
  if(data.precinct)pills.push('<span class="pill neutral">Precinct: '+esc(data.precinct)+'</span>');
  $("#meta").innerHTML=pills.join("");

  renderOffices(data.offices||[]);
  renderAsOf(data);
  setupBoundaries(a,data.districts);
}

function renderMember(m){
  const sub=[];
  if(m.seat)sub.push("Seat "+m.seat);
  if(m.termExpires)sub.push("Term ends "+m.termExpires);
  if(m.district)sub.push("District "+m.district);
  const acts=[];
  if(m.url)acts.push('<a href="'+esc(m.url)+'" target="_blank" rel="noopener">Official page ↗</a>');
  if(m.email)acts.push('<a href="mailto:'+esc(m.email)+'">Email</a>');
  else if(m.contactUrl)acts.push('<a href="'+esc(m.contactUrl)+'" target="_blank" rel="noopener">Contact form ↗</a>');
  if(m.phone)acts.push('<a href="tel:'+esc(m.phone.replace(/[^\d+]/g,""))+'">'+esc(m.phone)+'</a>');
  if(m.districtPhone)acts.push('<a href="tel:'+esc(m.districtPhone.replace(/[^\d+]/g,""))+'">Local: '+esc(m.districtPhone)+'</a>');
  if(m.dcPhone)acts.push('<a href="tel:'+esc(m.dcPhone.replace(/[^\d+]/g,""))+'">DC: '+esc(m.dcPhone)+'</a>');

  return '<div class="member">'+
    '<div class="mTop"><span class="mName">'+esc(m.name)+'</span>'+(m.party?'<span class="pill neutral">'+esc(m.party)+'</span>':'')+'</div>'+
    (sub.length?'<div class="mSub">'+esc(sub.join(" · "))+'</div>':'')+
    (m.note?'<div class="note">'+esc(m.note)+'</div>':'')+
    (acts.length?'<div class="actions">'+acts.join("")+'</div>':'')+
  '</div>';
}

function renderOffices(offices){
  $("#cards").innerHTML=offices.map(o=>{
    const sb=o.schoolBoard?'<div class="mSub" style="margin-top:10px;padding-top:8px;border-top:1px solid var(--line)">School Board: <b>'+esc(o.schoolBoard.name)+'</b> · <a href="'+esc(o.schoolBoard.url)+'" target="_blank" rel="noopener" style="color:var(--acc);font-weight:600">Mat-Su School Board ↗</a></div>':"";
    return '<div class="card">'+
      '<div class="cardHead"><h2>'+esc(o.jurisdiction)+'</h2><span class="distTag">'+esc(o.district)+'</span></div>'+
      (o.area?'<div class="muted">'+esc(o.area)+'</div>':'')+
      (o.members||[]).map(renderMember).join("")+sb+
    '</div>';
  }).join("");
}

function renderAsOf(data){
  const links=(data.sources||[]).map(s=>'<a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.label)+'</a>').join(" · ");
  const label=esc(data.asOfLabel||data.asOf);
  const status=data.stale
    ? '<b>Could not re-verify since '+label+'.</b> The weekly check against official rosters is behind, so some names may be out of date.'
    : '<b>Last validated '+label+'</b> against official rosters (weekly automatic check).';
  const ord=n=>n+(["th","st","nd","rd"][(n%100>10&&n%100<14)?0:(n%10<4?n%10:0)]);
  const leg=data.legislature?' Alaska Legislature: '+ord(data.legislature)+'.':'';
  const soon=Date.now()<Date.UTC(2027,0,20)?' Newly elected state &amp; federal officials take office in January 2027.':'';
  $("#asof").innerHTML=status+leg+' U.S. Congress members are updated by hand.'+soon+'<br>Sources: '+links;
}

// ---- map & district boundaries ----
function initMap(a){
  if(!map){
    map=L.map("map",{zoomControl:false,attributionControl:true}).setView([a.lat,a.lng],13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
  }else{
    map.setView([a.lat,a.lng],13);
  }
  if(marker)marker.remove();
  marker=L.circleMarker([a.lat,a.lng],{radius:8,color:"#fff",weight:3,fillColor:"#1e5a8a",fillOpacity:1}).addTo(map);
  if(polyLayer){polyLayer.remove();polyLayer=null}
  setTimeout(()=>map.invalidateSize(),50);
}

async function setupBoundaries(a,d){
  boundaries={};
  const opts=[];
  if(d.house)opts.push({key:"house",type:"house",id:d.house,label:"House "+d.house,color:"#1e5a8a"});
  if(d.senate)opts.push({key:"senate",type:"senate",id:d.senate,label:"Senate "+d.senate,color:"#7c3aed"});
  if(d.assembly)opts.push({key:"assembly",type:d.assembly.type,id:d.assembly.id,label:"Assembly "+d.assembly.id,color:"#0f766e"});
  if(!opts.length){$("#tabs").hidden=true;return}

  const tabs=$("#tabs");
  tabs.innerHTML=opts.map((o,i)=>'<button type="button" data-k="'+o.key+'" class="'+(i===0?"on":"")+'">'+esc(o.label)+'</button>').join("")+'<button type="button" data-k="pin">Pin</button>';
  tabs.hidden=false;

  tabs.onclick=e=>{
    const k=e.target.dataset.k;
    if(!k)return;
    if(k==="pin"){map.setView([a.lat,a.lng],15);return}
    tabs.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.k===k));
    drawBoundary(k,opts.find(o=>o.key===k));
  };

  await Promise.all(opts.map(async o=>{
    try{boundaries[o.key]=await(await fetch("/vote/api/boundary?"+new URLSearchParams({type:o.type,id:o.id}))).json()}catch(e){}
  }));
  drawBoundary(opts[0].key,opts[0]);
}

function drawBoundary(key,opt){
  if(!map||!opt)return;
  if(polyLayer){polyLayer.remove();polyLayer=null}
  const geo=boundaries[key];
  if(!geo||!geo.features?.length)return;
  polyLayer=L.geoJSON(geo,{style:{color:opt.color,weight:2.5,fillColor:opt.color,fillOpacity:.1}}).addTo(map);
  const b=polyLayer.getBounds();
  if(b.isValid())map.fitBounds(b,{padding:[22,22],maxZoom:15});
  if(marker)marker.bringToFront();
}

document.addEventListener("click",e=>{if(!e.target.closest(".search"))$("#sug").hidden=true});
const saved=store.get("vdf1");
if(saved&&saved.lat){$("#q").value=saved.label;$("#clr").hidden=false;pick=saved;resolve(saved)}
</script></body></html>`;

// The page is written for "/vote"; swap in the base path from config.js (use "" for the site root).
export function renderPage(config) {
  const base = !config.basePath || config.basePath === "/" ? "" : "/" + String(config.basePath).replace(/^\/+|\/+$/g, "");
  return TEMPLATE.replaceAll("/vote/", `${base}/`);
}
