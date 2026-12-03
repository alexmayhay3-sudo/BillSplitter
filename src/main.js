import './style.css';

const STORE='billsplitter-v1';
const money=n=>'₱'+Math.round(Number(n||0)).toLocaleString('en-PH');
const id=()=>crypto.randomUUID?.()||String(Date.now()+Math.random());
const fresh=()=>({groups:[{id:id(),name:'My First Group',members:[],columns:[{id:id(),name:'Delivery',mode:'shared'}],shared:{},sharedNotes:{}}],active:null});
let state;
try{state=JSON.parse(localStorage.getItem(STORE))||fresh()}catch{state=fresh()}
if(!state.groups?.length)state=fresh();
state.active ||= state.groups[0].id;
let dialog=null;
const save=()=>localStorage.setItem(STORE,JSON.stringify(state));
const group=()=>state.groups.find(g=>g.id===state.active)||state.groups[0];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sharedEach=(g,c)=>Math.round(Number(g.shared?.[c.id]||0)/Math.max(1,g.members.length));
const amount=(g,m,c)=>c.mode==='shared'?sharedEach(g,c):Number(m.values?.[c.id]||0);
const total=(g,m)=>g.columns.reduce((s,c)=>s+amount(g,m,c),0);
const all=g=>g.members.reduce((s,m)=>s+total(g,m),0);
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('visible');setTimeout(()=>el.classList.remove('visible'),2100)}
function modal(title,body,submitText,fn){dialog={title,body,submitText,fn};renderDialog()}
function renderDialog(){const old=document.querySelector('.overlay');old?.remove();if(!dialog)return;const el=document.createElement('div');el.className='overlay';el.innerHTML=`<form class="dialog"><button type="button" class="close" aria-label="Close">×</button><h2>${dialog.title}</h2>${dialog.body}<button class="primary full" type="submit">${dialog.submitText}</button></form>`;document.body.append(el);el.addEventListener('click',e=>{if(e.target===el){dialog=null;el.remove()}});el.querySelector('.close').onclick=()=>{dialog=null;el.remove()};el.querySelector('form').onsubmit=e=>{e.preventDefault();const form=new FormData(e.currentTarget);dialog.fn(form);dialog=null;el.remove();save();render()}}
function noteButton(note,attrs){return `<button type="button" class="noteBtn ${note?'hasNote':''}" title="${note?esc(note):'Add a note'}" aria-label="${note?'View or edit note':'Add note'}" ${attrs}>▤</button>`}
function render(){
 const g=group();if(!g)return;
 g.sharedNotes ||= {};
 const sum=all(g),paid=g.members.filter(m=>m.paid),collected=paid.reduce((s,m)=>s+total(g,m),0),unpaid=sum-collected;
 const headers=g.columns.map(c=>`<th class="expenseColHead"><div class="columnTitle"><span><span class="colIcon">${c.mode==='shared'?'↗':'✦'}</span>${esc(c.name)}</span><button type="button" class="deleteColumn" data-delete-column="${c.id}" aria-label="Delete ${esc(c.name)} column" title="Delete column">×</button></div><small>${c.mode==='shared'?'SHARED':'INDIVIDUAL'}</small></th>`).join('');
 const sharedRow=g.columns.map(c=>c.mode==='shared'? `<td><div class="cellStack"><input class="cellInput sharedInput" data-shared="${c.id}" aria-label="${esc(c.name)} shared total" type="number" min="0" step="1" value="${Math.round(Number(g.shared?.[c.id]||0))}">${noteButton(g.sharedNotes[c.id],`data-shared-note="${c.id}"`)}</div></td>`:'<td class="mutedCell">—</td>').join('');
 const rows=g.members.map(m=>`<tr class="${m.paid?'paidRow':''}">
 <td class="nameCell"><div class="memberIdentity"><span class="avatar">${esc(m.name.trim().charAt(0).toUpperCase()||'?')}</span><div><strong>${esc(m.name)}</strong>${m.notes?'<small>'+esc(m.notes)+'</small>':''}</div></div></td>
 ${g.columns.map(c=>c.mode==='shared'? `<td class="amountCell">${money(amount(g,m,c))}</td>`:`<td><div class="cellStack"><input class="cellInput" data-member="${m.id}" data-column="${c.id}" aria-label="${esc(m.name)} ${esc(c.name)}" type="number" min="0" step="1" value="${Math.round(Number(m.values?.[c.id]||0))}">${noteButton(m.cellNotes?.[c.id],`data-cell-note="${m.id}" data-note-column="${c.id}"`)}</div></td>`).join('')}
 <td><button class="status ${m.paid?'paidStatus':'unpaidStatus'}" data-pay="${m.id}">${m.paid?'✓ PAID':'UNPAID'}</button></td>
 <td><button class="status ${m.paid?'paidStatus':'unpaidStatus'}" data-pay="${m.id}">${m.paid?'✓ PAID':'UNPAID'}</button></td>
 <td><button class="quiet editBtn" data-edit="${m.id}">•••</button></td></tr>`).join('');
 <td class="totalCell">${money(total(g,m))}</td>
 document.querySelector('#app').innerHTML=`
 <header class="appbar"><div class="brandmark">₱</div><div class="brandtext"><strong>BillSplitter</strong><small>GROUP EXPENSES, MADE SIMPLE</small></div><button class="round" id="newGroup" title="New group">＋</button></header>
 <main>
  <section class="hero"><div class="heroTop"><div><div class="fieldLabel">YOUR GROUP</div><h1>${esc(g.name)}</h1><p>Keep everyone's share clear and settled.</p></div><div class="heroMark">✦</div></div>
  <select id="groupSelect" aria-label="Choose group">${state.groups.map(x=>`<option value="${x.id}" ${x.id===g.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
  <button class="quiet renameBtn" id="rename">Edit group name</button></section>
  <section class="summaryStrip"><div><span class="summaryIcon">♧</span><small>MEMBERS</small><b>${g.members.length}</b></div><div><span class="summaryIcon">◎</span><small>TOTAL BILL</small><b>${money(sum)}</b></div><div><span class="summaryIcon greenText">✓</span><small>PAID</small><b class="greenText">${money(collected)}</b></div><div><span class="summaryIcon redText">◷</span><small>UNPAID</small><b class="redText">${money(unpaid)}</b></div></section>
  <div class="sheetActions"><button class="primary" id="addMember">＋ Add member</button><button class="secondary" id="addColumn">＋ Add expense</button><button class="secondary exportBtn" id="export">↓ Export</button></div>
  <section class="sheetPanel"><div class="sheetHeading"><div><strong>Expense breakdown</strong><span>Enter shared totals once, or individual amounts per person.</span></div><span class="livePill"><i></i> SAVED ON THIS DEVICE</span></div>
   <div class="tableScroll"><table class="expenseTable"><thead><tr><th class="stickyName">MEMBER</th>${headers}<th>STATUS</th><th></th><th class="stickyTotal">TOTAL PAYMENT</th></tr></thead>
   <tbody><tr class="sharedRow"><td class="stickyName"><strong>SHARED TOTAL</strong><small>Split across members</small></td>${sharedRow}<td class="mutedCell">—</td><td></td><td class="totalCell mutedCell">—</td></tr>
   ${rows||`<tr><td colspan="${g.columns.length+4}" class="emptyCell">Add your first member to start splitting expenses.</td></tr>`}
   </tbody><tfoot><tr><td class="stickyName"><strong>GROUP TOTAL</strong></td>${g.columns.map(c=>`<td>${money(c.mode==='shared'?Number(g.shared?.[c.id]||0):g.members.reduce((s,m)=>s+Number(m.values?.[c.id]||0),0))}</td>`).join('')}<td class="totalCell">${money(sum)}</td><td colspan="2"></td></tr></tfoot></table></div>
   <div class="sheetHint"><span>ⓘ</span> Shared expenses are rounded to whole pesos per person. Tap the note icon or hover over it to see a note.</div>
  </section><section class="bottomSummary"><div><small>GROUP TOTAL</small><strong>${money(sum)}</strong></div><div><small>SETTLED</small><strong class="greenText">${money(collected)}</strong></div><div><small>REMAINING</small><strong class="redText">${money(unpaid)}</strong></div></section>
  <div class="footnote">Your expenses stay on this device. Export a backup anytime.</div>
 </main><div id="toast" class="toast"></div>`;
 document.querySelector('#newGroup').onclick=newGroup;
 document.querySelector('#rename').onclick=()=>modal('Rename group','<label>Group name<input name="name" required maxlength="50" value="'+esc(g.name)+'"></label>','Save',f=>g.name=f.get('name').trim());
 document.querySelector('#groupSelect').onchange=e=>{state.active=e.target.value;save();render()};
 document.querySelector('#addMember').onclick=addMember;document.querySelector('#addColumn').onclick=addColumn;document.querySelector('#export').onclick=exportData;
 document.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{const m=g.members.find(x=>x.id===b.dataset.pay);m.paid=!m.paid;save();render()});
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editMember(b.dataset.edit));
 document.querySelectorAll('[data-delete-column]').forEach(b=>b.onclick=()=>deleteColumn(b.dataset.deleteColumn));
 document.querySelectorAll('[data-shared]').forEach(inp=>inp.onchange=()=>{g.shared[inp.dataset.shared]=Math.round(Number(inp.value||0));save();render()});
 document.querySelectorAll('[data-column]').forEach(inp=>inp.onchange=()=>{const m=g.members.find(x=>x.id===inp.dataset.member);m.values||={};m.values[inp.dataset.column]=Math.round(Number(inp.value||0));save();render()});
 document.querySelectorAll('[data-shared-note]').forEach(b=>b.onclick=()=>editNote(g.sharedNotes,b.dataset.sharedNote,'Shared expense note'));
 document.querySelectorAll('[data-cell-note]').forEach(b=>b.onclick=()=>{const m=g.members.find(x=>x.id===b.dataset.cellNote);m.cellNotes||={};editNote(m.cellNotes,b.dataset.noteColumn,'Expense note')});
}
function editNote(target,key,title){modal(title,`<label>Note (optional)<textarea name="note" rows="4" maxlength="300" placeholder="Add details about this amount...">${esc(target[key]||'')}</textarea></label>`,'Save note',f=>{const value=f.get('note').trim();if(value)target[key]=value;else delete target[key]})}
function newGroup(){modal('Create a group','<label>Group name<input name="name" required maxlength="50" placeholder="e.g. Friday Food Orders"></label>','Create group',f=>{const g={id:id(),name:f.get('name').trim(),members:[],columns:[{id:id(),name:'Delivery',mode:'shared'}],shared:{},sharedNotes:{}};state.groups.push(g);state.active=g.id})}
function addMember(){const g=group();modal('Add a member','<label>Member name<input name="name" required maxlength="40" placeholder="e.g. Alex"></label><label>Order note (optional)<input name="notes" maxlength="120" placeholder="Burger meal, no onions"></label>','Add member',f=>g.members.push({id:id(),name:f.get('name').trim(),notes:f.get('notes').trim(),paid:false,values:{},cellNotes:{}}))}
function addColumn(){const g=group();modal('Add expense','<label>Expense name<input name="name" required maxlength="30" placeholder="e.g. Delivery, Drinks"></label><label>How is it charged?<select name="mode"><option value="shared">Shared equally among members</option><option value="individual">Individual amount per member</option></select></label><label>Shared total amount (₱)<input name="amount" type="number" min="0" step="1" value="0"></label>','Add expense',f=>{const c={id:id(),name:f.get('name').trim(),mode:f.get('mode')};g.columns.push(c);if(c.mode==='shared')g.shared[c.id]=Math.round(Number(f.get('amount')||0))})}
function deleteColumn(cid){const g=group(),c=g.columns.find(x=>x.id===cid);if(!c)return;if(!confirm('Delete the "'+c.name+'" expense column and all amounts and notes in it? This cannot be undone.'))return;g.columns=g.columns.filter(x=>x.id!==cid);delete g.shared?.[cid];delete g.sharedNotes?.[cid];g.members.forEach(m=>{if(m.values)delete m.values[cid];if(m.cellNotes)delete m.cellNotes[cid]});save();render();toast('Expense column deleted')}
function editMember(mid){const g=group(),m=g.members.find(x=>x.id===mid);if(!m)return;modal('Edit member',`<label>Name<input name="name" required value="${esc(m.name)}"></label><label>Order note<input name="notes" value="${esc(m.notes)}"></label><button type="button" class="danger full" id="deleteMember">Remove member</button>`,'Save changes',f=>{m.name=f.get('name').trim();m.notes=f.get('notes').trim()});document.querySelector('#deleteMember').onclick=()=>{if(confirm('Remove '+m.name+' from this group?')){g.members=g.members.filter(x=>x.id!==mid);document.querySelector('.overlay')?.remove();dialog=null;save();render()}}}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='billsplitter-backup.json';a.click();URL.revokeObjectURL(a.href);toast('Backup exported')}
window.addEventListener('beforeunload',save);render();
