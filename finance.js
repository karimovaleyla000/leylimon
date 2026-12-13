'use strict';
const KEY='hesabim-v1', $=id=>document.getElementById(id), defaults={expense:['Ərzaq','Kirayə','Kommunal','Nəqliyyat','İnternet və telefon','Sağlamlıq','Təhsil','Geyim','Əyləncə','Borc ödənişi','Digər'],income:['Maaş','Əlavə qazanc','Hədiyyə','Digər']};
const fresh=()=>({version:1,opening:0,categories:JSON.parse(JSON.stringify(defaults)),transactions:[],limits:{}}); let data;try{data=JSON.parse(localStorage.getItem(KEY))||fresh()}catch{data=fresh()}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('az-AZ',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100)+' ₼';
function parseMoney(s,allowZero=false){s=String(s).trim().replace(',','.');if(!/^\d+(?:\.\d{1,2})?$/.test(s))return null;let [a,b='']=s.split('.');let n=Number(a)*100+Number((b+'00').slice(0,2));return Number.isSafeInteger(n)&&(allowZero?n>=0:n>0)?n:null}
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const today=()=>{let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function shift(m,n){let [y,x]=(m||today().slice(0,7)).split('-').map(Number),d=new Date(0);d.setFullYear(y,x-1+n,1);return String(d.getFullYear()).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')}
const monthControl = $('month');
const monthNames = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
function updateMonthLabel() {
  if (monthControl.type !== 'month') return;
  const [year, month] = monthControl.value.split('-');
  const label = monthNames[Number(month) - 1] + ' ' + year;
  $('monthLabel').textContent = label;
  monthControl.setAttribute('aria-label', 'Ay seçin — ' + label);
  monthControl.parentElement.classList.add('is-localized');
}
monthControl.addEventListener('click', event => {
  if (event.detail && monthControl.type === 'month' && typeof monthControl.showPicker === 'function') {
    try { monthControl.showPicker(); } catch { /* The browser still exposes its native control. */ }
  }
});
monthControl.value=today().slice(0,7); let editing=null;
function options(select,items,initial){select.innerHTML=items.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('');if(initial!==undefined&&items.some(x=>x[0]===initial))select.value=initial}

const walletArt='<svg class="illustration" viewBox="0 0 120 95" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="47" r="42" fill="var(--soft)" stroke="none"/><path d="M27 37V27a7 7 0 0 1 7-7h53M27 38a7 7 0 0 1 7-7h53a7 7 0 0 1 7 7v32a7 7 0 0 1-7 7H34a7 7 0 0 1-7-7z"/><path d="M78 45h18v18H78a9 9 0 0 1 0-18z" fill="var(--soft)"/><circle cx="81" cy="54" r="2" fill="currentColor" stroke="none"/><circle cx="63" cy="21" r="9" fill="var(--surface)"/><path d="M63 17v8m-3-6h5m-5 4h5"/></svg>';
const iconPaths={'Ərzaq':'<path d="M3 4h2l2 10h10l2-7H6M8 19h.01M16 19h.01"/>','Kirayə':'<path d="M3 10l9-7 9 7M5 9v11h14V9M9 20v-6h6v6"/>','Kommunal':'<path d="M9 18h6m-5 3h4M8 14a7 7 0 1 1 8 0c-1 .8-1.5 1.4-1.5 2h-5c0-.6-.5-1.2-1.5-2z"/>','Nəqliyyat':'<rect x="4" y="4" width="16" height="14" rx="3"/><path d="M4 12h16M7 18v2m10-2v2M7 15h.01M17 15h.01"/>','İnternet və telefon':'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 18h4"/>','Sağlamlıq':'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>','Təhsil':'<path d="M3 5c4-2 7-1 9 1v14c-2-2-5-3-9-1zM21 5c-4-2-7-1-9 1v14c2-2 5-3 9-1z"/>','Geyim':'<path d="M8 4l4 2 4-2 5 4-3 4-2-1v9H8v-9l-2 1-3-4z"/>','Əyləncə':'<path d="M9 18V5l10-2v13M9 18c0 2-4 3-5 1s1-3 5-3m10 0c0 2-4 3-5 1s1-3 5-3"/>','Borc ödənişi':'<path d="M3 8h16m-4-4 4 4-4 4M21 16H5m4-4-4 4 4 4"/>','Digər':'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>','Maaş':'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/>','Əlavə qazanc':'<path d="M4 18h16M5 15l4-4 3 2 6-7m-4 0h4v4"/>','Hədiyyə':'<rect x="3" y="10" width="18" height="10" rx="1"/><path d="M2 7h20v3H2zm10 0v13M12 7C5 7 6 2 9 3c2 .5 3 4 3 4zm0 0c7 0 6-5 3-4-2 .5-3 4-3 4z"/>'};
function categoryIcon(name){return '<svg class="cat-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(Object.hasOwn(iconPaths,name)?iconPaths[name]:iconPaths['Digər'])+'</svg>'}
let lastAmounts=null,lastBarMonth=null;const warned=new Set();const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function animateAmounts(values){let nodes=$('cards').querySelectorAll('strong');let before=lastAmounts;lastAmounts=values.slice();if(!before||reduceMotion())return;nodes.forEach((node,i)=>{let from=before[i],to=values[i];if(from===to)return;let start=performance.now(),sign=i===1?'+':i===2?'−':null;function step(now){if(!node.isConnected)return;let f=Math.min(1,(now-start)/450),v=Math.round(from+(to-from)*(1-(1-f)*(1-f)));node.textContent=sign?sign+money(Math.abs(v)):(i===3?(v>0?'+':v<0?'−':'')+money(Math.abs(v)):money(v));if(f<1)requestAnimationFrame(step)}requestAnimationFrame(step)})}
function showFeedback(type){document.querySelector('.feedback')?.remove();let el=document.createElement('div');el.className='feedback';el.setAttribute('role','status');el.innerHTML=type==='income'?'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="17" width="30" height="18" rx="5"/><path d="M26 24h9v6h-9a3 3 0 0 1 0-6z"/><g class="coin"><circle cx="20" cy="10" r="6" fill="var(--surface)"/><path d="M20 6v8"/></g></svg><span>Mədaxil əlavə edildi</span>':'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2"><circle cx="20" cy="20" r="15"/><path class="check" d="m12 20 5 5 11-12"/></svg><span>Məxaric əlavə edildi</span>';document.body.appendChild(el);setTimeout(()=>el.remove(),1800)}

function render(){if(!$('month').value)$('month').value=today().slice(0,7);updateMonthLabel();let month=$('month').value, tx=data.transactions.filter(t=>t.date.slice(0,7)===month), prev=data.transactions.filter(t=>t.date.slice(0,7)===shift(month,-1));let sum=(arr,type)=>arr.filter(t=>t.type===type).reduce((a,t)=>a+t.amount,0);let inc=sum(tx,'income'),exp=sum(tx,'expense'),oldInc=sum(prev,'income'),oldExp=sum(prev,'expense'),balance=data.opening+sum(data.transactions,'income')-sum(data.transactions,'expense');let diff=(n)=> (n>0?'+':n<0?'−':'')+money(Math.abs(n));
$('cards').innerHTML=[["Ümumi qalıq",money(balance),balance<0?'red':'','Bütün əməliyyatlar üzrə'],["Mədaxil",'+'+money(inc),'green','Keçən ay: '+money(oldInc)],["Məxaric",'−'+money(exp),'red','Keçən ay: '+money(oldExp)],["Ayın fərqi",diff(inc-exp),inc-exp<0?'red':'green','Keçən ay: '+diff(oldInc-oldExp)]].map(x=>`<div class="card"><small>${x[0]}</small><strong class="${x[2]}">${x[1]}</strong><small>${x[3]}</small></div>`).join('');
let groups=Object.create(null);tx.filter(t=>t.type==='expense').forEach(t=>groups[t.category]=(groups[t.category]||0)+t.amount);let entries=Object.entries(groups).sort((a,b)=>b[1]-a[1]);$('breakdown').innerHTML=entries.length?entries.map(([name,n])=>`<div class="category"><div class="row"><strong>${categoryIcon(name)} ${esc(name)}</strong><span>${money(n)} · ${(n/exp*100).toLocaleString('az-AZ',{maximumFractionDigits:1})}%</span></div><div class="bar ${lastBarMonth!==month?'animate':''}"><i style="width:${n/exp*100}%"></i></div></div>`).join(''):'<div class="empty">'+walletArt+'<strong>İlk əməliyyatını əlavə et</strong><br><span class="note">Bu ay üçün xərc əlavə etmək üçün + düyməsinə toxun.</span></div>';
let limits=Object.assign(Object.create(null), data.limits[month]);let budgetEntries=Object.entries(limits).filter(([k,v])=>v>0&&data.categories.expense.includes(k));$('budgets').innerHTML=budgetEntries.length?budgetEntries.map(([name,limit])=>{let n=groups[name]||0,p=n/limit*100;return `<div class="category"><div class="row"><strong>${esc(name)}</strong><span>${money(n)} / ${money(limit)}</span></div><div class="bar"><i style="width:${Math.min(p,100)}%;background:${p>100?'#bd3e4a':p>=80?'#d59a2e':'#2c9272'}"></i></div><div class="${p>100?'badge over':p>=80?'badge':'note'}">${p>100?'<span class="warn-icon '+(!warned.has(month+'|'+name)?'shake':'')+'" aria-hidden="true">⚠</span> Limit keçilib':p>=80?'Limitin 80%-nə çatıb':Math.round(p)+'% istifadə olunub'}</div></div>`}).join(''):'<div class="empty">Bu ay üçün limit qoyulmayıb.<br><span class="note">Parametrlərdən limit əlavə edin.</span></div>';
lastBarMonth=month;budgetEntries.forEach(([name,limit])=>{let key=month+'|'+name;if((groups[name]||0)>limit)warned.add(key);else warned.delete(key)});animateAmounts([balance,inc,exp,inc-exp]);
let typ=$('filterType').value,cat=$('filterCategory').value;let names=typ?data.categories[typ]:[...new Set([...data.categories.expense,...data.categories.income])];options($('filterCategory'),[['','Bütün kateqoriyalar'],...names.map(x=>[x,x])],cat);let filtered=data.transactions.filter(t=>(!$('filterMonth').value||t.date.slice(0,7)===$('filterMonth').value)&&(!typ||t.type===typ)&&(!$('filterCategory').value||t.category===$('filterCategory').value)&&t.note.toLocaleLowerCase('az').includes($('search').value.toLocaleLowerCase('az'))).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));$('count').textContent=filtered.length+' əməliyyat';$('transactions').innerHTML=filtered.length?filtered.map(t=>`<div class="transaction"><div><strong>${esc(t.category)}</strong><small>${esc(t.date.split('-').reverse().join('.'))}${t.note?' · '+esc(t.note):''}</small></div><span class="amount ${t.type==='income'?'green':'red'}">${t.type==='income'?'+':'−'}${money(t.amount)}</span><div class="actions"><button class="small" data-edit="${esc(t.id)}">Dəyiş</button><button class="small danger" data-delete="${esc(t.id)}">Sil</button></div></div>`).join(''):'<div class="empty">'+(!data.transactions.length?walletArt+'<strong>İlk əməliyyatını əlavə et</strong><br>':'Əməliyyat tapılmadı.<br>')+'<span class="note">+ düyməsi ilə qeyd əlavə edin və ya filtrləri dəyişin.</span></div>';
let ct=$('catType').value;$('catList').innerHTML=data.categories[ct].map(c=>`<div class="catrow"><span>${esc(c)}</span>${c==='Digər'?'<small class="muted">əsas</small>':`<button class="small" data-rename="${esc(c)}">Dəyiş</button><button class="small danger" data-catdelete="${esc(c)}">Sil</button>`}</div>`).join('');$('limitSettings').innerHTML=data.categories.expense.map(c=>`<label class="limitrow"><span class="row"><span>${esc(c)}</span><input inputmode="decimal" data-limit="${esc(c)}" value="${limits[c]?String(limits[c]/100).replace('.',','):''}" placeholder="₼"></span></label>`).join('');$('opening').value=String(data.opening/100).replace('.',',');}
function paintCategories(){let chosen=$('category').value;$('categoryButtons').innerHTML=data.categories[$('type').value].map(c=>`<button type="button" data-category="${esc(c)}" aria-pressed="${c===chosen}">${categoryIcon(c)} ${esc(c)}</button>`).join('')}function categoryOptions(){options($('category'),data.categories[$('type').value].map(x=>[x,x]));if(!$('category').value)$('category').value=data.categories[$('type').value][0];paintCategories()}$('categoryButtons').onclick=e=>{let b=e.target.closest('[data-category]');if(b){$('category').value=b.dataset.category;paintCategories()}};function openForm(t){editing=t?.id||null;$('formTitle').textContent=t?'Əməliyyatı dəyiş':'Yeni əməliyyat';$('type').value=t?.type||'expense';categoryOptions();if(t){$('category').value=t.category;paintCategories()};$('amount').value=t?String(t.amount/100).replace('.',','):'';$('date').value=t?.date||today();$('note').value=t?.note||'';$('error').textContent='';$('dialog').showModal();$('amount').focus()}
$('add').onclick=()=>openForm();$('quickAdd').onclick=()=>openForm();$('cancel').onclick=()=>$('dialog').close();$('type').onchange=categoryOptions;$('form').onsubmit=e=>{e.preventDefault();let amount=parseMoney($('amount').value);if(amount===null){$('error').textContent='Müsbət məbləğ daxil edin (ən çox 2 onluq rəqəm).';return}let t={id:editing||Date.now().toString(36)+Math.random().toString(36).slice(2),type:$('type').value,amount,category:$('category').value,date:$('date').value,note:$('note').value.trim()};let isNew=!editing;if(editing)data.transactions[data.transactions.findIndex(x=>x.id===editing)]=t;else data.transactions.push(t);save();$('dialog').close();render();if(isNew)showFeedback(t.type)};
$('prev').onclick=()=>{$('month').value=shift($('month').value,-1);render()};$('next').onclick=()=>{$('month').value=shift($('month').value,1);render()};['month','filterMonth','filterType','filterCategory','search','catType'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',render));
$('transactions').onclick=e=>{let id=e.target.dataset.edit||e.target.dataset.delete;if(!id)return;let t=data.transactions.find(x=>x.id===id);if(e.target.dataset.edit)openForm(t);else if(confirm('Bu əməliyyatı silmək istədiyinizə əminsiniz?')){data.transactions=data.transactions.filter(x=>x.id!==id);save();render()}};
$('saveOpening').onclick=()=>{let n=parseMoney($('opening').value,true);if(n===null)return alert('Düzgün, mənfi olmayan başlanğıc məbləğ daxil edin.');data.opening=n;save();render()};$('addCat').onclick=()=>{let n=$('catName').value.trim(),type=$('catType').value;if(!n)return alert('Kateqoriya adı daxil edin.');if(data.categories[type].some(x=>x.toLocaleLowerCase('az')===n.toLocaleLowerCase('az')))return alert('Bu kateqoriya artıq mövcuddur.');data.categories[type].push(n);$('catName').value='';save();render()};
$('catList').onclick=e=>{let old=e.target.dataset.rename||e.target.dataset.catdelete;if(!old)return;let type=$('catType').value;if(e.target.dataset.rename){let n=prompt('Yeni kateqoriya adı:',old);if(n===null)return;n=n.trim();if(n===old)return;if(!n||data.categories[type].some(x=>x!==old&&x.toLocaleLowerCase('az')===n.toLocaleLowerCase('az')))return alert('Fərqli və boş olmayan ad daxil edin.');data.categories[type][data.categories[type].indexOf(old)]=n;data.transactions.forEach(t=>{if(t.type===type&&t.category===old)t.category=n});if(type==='expense')Object.values(data.limits).forEach(l=>{if(Object.hasOwn(l,old)){Object.defineProperty(l,n,{value:l[old],enumerable:true,writable:true,configurable:true});delete l[old]}})}else{if(!confirm('Kateqoriya silinsin? Əməliyyatları “Digər” kateqoriyasına köçürüləcək.'))return;data.categories[type]=data.categories[type].filter(x=>x!==old);data.transactions.forEach(t=>{if(t.type===type&&t.category===old)t.category='Digər'});if(type==='expense')Object.values(data.limits).forEach(l=>delete l[old])}save();render()};
$('saveLimits').onclick=()=>{let l=Object.create(null);for(const el of document.querySelectorAll('[data-limit]')){if(!el.value.trim())continue;let n=parseMoney(el.value,true);if(n===null)return alert('Limitlər üçün düzgün, mənfi olmayan məbləğ daxil edin.');if(n)l[el.dataset.limit]=n}data.limits[$('month').value]=l;save();render();alert('Limitlər yadda saxlanıldı.')};
function download(name,content,type){let a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}$('backup').onclick=()=>download('hesabim-ehtiyat.json',JSON.stringify(data,null,2),'application/json');$('restore').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let x=JSON.parse(await f.text());let valid=x&&x.version===1&&Number.isSafeInteger(x.opening)&&x.opening>=0&&['income','expense'].every(k=>Array.isArray(x.categories?.[k])&&x.categories[k].includes('Digər')&&x.categories[k].every(c=>typeof c==='string'&&c.length>0)&&new Set(x.categories[k]).size===x.categories[k].length)&&Array.isArray(x.transactions)&&x.transactions.every(t=>typeof t.id==='string'&&['income','expense'].includes(t.type)&&Number.isSafeInteger(t.amount)&&t.amount>0&&x.categories[t.type].includes(t.category)&&/^\d{4}-\d{2}-\d{2}$/.test(t.date)&&typeof t.note==='string')&&x.limits&&typeof x.limits==='object'&&Object.values(x.limits).every(l=>l&&typeof l==='object'&&Object.values(l).every(v=>Number.isSafeInteger(v)&&v>0));if(!valid)throw Error();if(confirm('Cari məlumatlar ehtiyat nüsxədəki məlumatlarla əvəz edilsin?')){data=x;save();render();alert('Məlumatlar bərpa edildi.')}}catch{alert('Ehtiyat nüsxə düzgün deyil və ya oxunmadı.')}e.target.value=''};
const themeKey = 'leylimon-theme';
const landingTheme = $('landingTheme');
const themeToggle = $('themeToggle');
let selectedTheme = 'light';
try {
  if (localStorage.getItem(themeKey) === 'dark') selectedTheme = 'dark';
} catch {}
function applyTheme() {
  const dark = selectedTheme === 'dark';
  document.documentElement.dataset.theme = selectedTheme;
  landingTheme.querySelector('.theme-label').textContent = dark ? 'Açıq rejim' : 'Tünd rejim';
  themeToggle.textContent = dark ? '☀ Açıq rejim' : '☾ Tünd rejim';
  landingTheme.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-pressed', String(dark));
}
function toggleTheme() {
  selectedTheme = selectedTheme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(themeKey, selectedTheme); } catch {}
  applyTheme();
}
landingTheme.onclick = themeToggle.onclick = toggleTheme;
applyTheme();
$('calculator').querySelector('a[href="#settings"]').addEventListener('click', () => { $('settings').open = true; });

function setScreen(app, moveFocus = false, target = null) {
  $('landing').hidden = app;
  $('calculator').hidden = !app;
  if ($('menuDialog').open) $('menuDialog').close();
  if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
  else window.scrollTo({ top: 0, behavior: 'instant' });
  if (moveFocus) {
    if (app) history.replaceState(null, '', '#' + (target?.id || 'overview'));
    const focusTarget = target || $(app ? 'overview' : 'hero-title');
    focusTarget.setAttribute('tabindex', '-1');
    focusTarget.focus({ preventScroll: true });
    window.dispatchEvent(new CustomEvent('leylimon:screen', { detail: { target: app ? target : null } }));
  }
}

document.querySelectorAll('[data-open-target]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setScreen(true, true, $(link.hash.slice(1)));
  });
});
document.querySelectorAll('[data-open-app]').forEach(button => button.addEventListener('click', () => setScreen(true, true)));
$('showLanding').onclick = () => {
  history.replaceState(null, '', '#giris');
  setScreen(false, true);
};
$('footerYear').textContent = new Date().getFullYear();
function updateDemo(){let a=$('demoIncome').value.trim(),b=$('demoExpense').value.trim();if(!a&&!b){$('demoError').textContent='';$('demoResult').textContent='Qalıq: —';return}let income=a?parseMoney(a,true):0,expense=b?parseMoney(b,true):0;if(income===null||expense===null){$('demoError').textContent='Mənfi olmayan məbləğ daxil edin (ən çox iki onluq rəqəm).';$('demoResult').textContent='Qalıq: —';return}$('demoError').textContent='';$('demoResult').textContent='Qalıq: '+money(income-expense)}$('demoIncome').addEventListener('input',updateDemo);$('demoExpense').addEventListener('input',updateDemo);
$('csv').onclick=()=>{let quote=v=>'"'+String(v).replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';let rows=[['Tarix','Növ','Kateqoriya','Məbləğ (AZN)','Qeyd'],...data.transactions.map(t=>[t.date,t.type==='income'?'Mədaxil':'Məxaric',t.category,(t.amount/100).toFixed(2).replace('.',','),t.note])];download('emeliyyatlar.csv','\ufeff'+rows.map(r=>r.map(quote).join(';')).join('\r\n'),'text/csv;charset=utf-8')};render();


function showLinkedSection(initial = false) {
  const section = location.hash.slice(1);
  const aliases = {
    problem: 'hell', 'icmal-numune': 'hell', kateqoriyalar: 'imkanlar',
    hesabat: 'hell', faydalar: 'imkanlar', kimler: 'nece', muqayise: 'imkanlar',
    telefon: 'nece', meslehet: 'nece', ehtiyat: 'mexfilik'
  };
  const target = $(Object.hasOwn(aliases, section) ? aliases[section] : section);
  if (!target) return false;
  if ($('landing').contains(target)) {
    if (initial || $('landing').hidden) setScreen(false, !initial, target);
    else if (target.id !== section) target.scrollIntoView({block:'start'});
    return true;
  }
  if ($('calculator').contains(target)) {
    if (target.id === 'settings') target.open = true;
    if (initial || $('calculator').hidden) setScreen(true, !initial, target);
    return true;
  }
  return false;
}
if (!showLinkedSection(true)) setScreen(Array.isArray(data.transactions) && data.transactions.length > 0);
window.addEventListener('hashchange', () => showLinkedSection());
