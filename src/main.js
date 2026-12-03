import './style.css';

const STORE='billsplitter-v1';
const money=n=>'₱'+Number(n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const id=()=>crypto.randomUUID?.()||String(Date.now()+Math.random());
const fresh=()=>({groups:[{id:id(),name:'My First Group',members:[],columns:[{id:id(),name:'Delivery',mode:'shared'}],shared:{}}],active:null});
let state;
try{state=JSON.parse(localStorage.getItem(STORE))||fresh()}catch{state=fresh()}
if(!state.groups?.length)state=fresh();
state.active ||= state.groups[0].id;
let dialog=null;
const save=()=>localStorage.setItem(STORE,JSON.stringify(state));
const group=()=>state.groups.find(g=>g.id===state.active)||state.groups[0];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sharedEach=(g,c)=>Number(g.shared?.[c.id]||0)/Math.max(1,g.members.length);
const amount=(g,m,c)=>c.mode==='shared'?sharedEach(g,c):Number(m.values?.[c.id]||0);
const total=(g,m)=>g.columns.reduce((s,c)=>s+amount(g,m,c),0);
const all=g=>g.members.reduce((s,m)=>s+total(g,m),0);
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('visible');setTimeout(()=>el.classList.remove('visible'),2100)}
function modal(title,body,submitText,fn){dialog={title,body,submitText,fn};renderDialog()}
function renderDialog(){const old=document.querySelector('.overlay');old?.remove();if(!dialog)return;const el=document.createElement('div');el.className='overlay';el.innerHTML=`<form class="dialog"><button type="button" class="close" aria-label="Close">×</button><h2>${dialog.title}</h2>${dialog.body}<button class="primary full" type="submit">${dialog.submitText}</button></form>`;document.body.append(el);el.addEventListener('click',e=>{if(e.target===el){dialog=null;el.remove()}});el.querySelector('.close').onclick=()=>{dialog=null;el.remove()};el.querySelector('form').onsubmit=e=>{e.preventDefault();const form=new FormData(e.currentTarget);dialog.fn(form);dialog=null;el.remove();save();render()}}
function render(){
 const g=group();if(!g)return;
 const sum=all(g),paid=g.members.filter(m=>m.paid),collected=paid.reduce((s,m)=>s+total(g,m),0);
 const headers=g.columns.map(c=>`<th>${esc(c.name)}<small>${c.mode==='shared'?'SHARED':'INDIVIDUAL'}</small></th>`).join('');
 const sharedRow=g.columns.map(c=>c.mode==='shared'? `<td><input class="cellInput sharedInput" data-shared="${c.id}" aria-label="${esc(c.name)} shared total" type="number" min="0" step=".01" value="${Number(g.shared?.[c.id]||0)}"></td>`:'<td class="mutedCell">—</td>').join('');
 const rows=g.members.map((m,i)=>`<tr class="${m.paid?'paidRow':''}">
 <td class="nameCell"><strong>${esc(m.name)}</strong><small>${esc(m.notes||'')}</small></td>
 ${g.columns.map(c=>c.mode==='shared'? `<td class="amountCell">${money(amount(g,m,c))}</td>`:`<td><input class="cellInput" data-member="${m.id}" data-column="${c.id}" aria-label="${esc(m.name)} ${esc(c.name)}" type="number" min="0" step=".01" value="${Number(m.values?.[c.id]||0)}"></td>`).join('')}
 <td class="totalCell">${money(total(g,m))}</td>
 <td><button class="status ${m.paid?'paidStatus':'unpaidStatus'}" data-pay="${m.id}">${m.paid?'PAID':'UNPAID'}</button></td>
 <td><button class="quiet editBtn" data-edit="${m.id}">Edit</button></td></tr>`).join('');
 document.querySelector('#app').innerHTML=`
 <header class="appbar"><div class="brandmark">₱</div><div class="brandtext"><strong>BillSplitter</strong><small>SIMPLE BILL SHEET</small></div><button class="round" id="newGroup">＋</button></header>
 <main>
  <div class="sheetTop"><div><div class="fieldLabel">GROUP</div><h1>${esc(g.name)}</h1></div><button class="quiet" id="rename">Rename</button></div>
  <select id="groupSelect" aria-label="Choose group">${state.groups.map(x=>`<option value="${x.id}" ${x.id===g.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
  <div class="summaryStrip"><div><small>MEMBERS</small><b>${g.members.length}</b></div><div><small>TOTAL BILL</small><b>${money(sum)}</b></div><div><small>PAID</small><b class="greenText">${money(collected)}</b></div><div><small>LEFT</small><b class="redText">${money(sum-collected)}</b></div></div>
  <div class="sheetActions"><button class="primary" id="addMember">＋ Add member</button><button class="secondary" id="addColumn">＋ Add expense column</button><button class="secondary" id="export">Export</button></div>
  <section class="sheetPanel"><div class="sheetHeading"><strong>Expense sheet</strong><span>Enter amounts directly into the cells</span></div>
   <div class="tableScroll"><table class="expenseTable"><thead><tr><th class="stickyName">MEMBER / ORDER NOTE</th>${headers}<th>TOTAL PAYMENT</th><th>STATUS</th><th></th></tr></thead>
   <tbody><tr class="sharedRow"><td class="stickyName"><strong>SHARED EXPENSE TOTAL</strong><small>Enter each shared bill once</small></td>${sharedRow}<td colspan="3" class="mutedCell">Split equally</td></tr>
   ${rows||`<tr><td colspan="${g.columns.length+4}" class="emptyCell">No members yet. Tap “Add member” to start.</td></tr>`}
   </tbody><tfoot><tr><td class="stickyName"><strong>GROUP TOTAL</strong></td>${g.columns.map(c=>`<td>${money(c.mode==='shared'?Number(g.shared?.[c.id]||0):g.members.reduce((s,m)=>s+Number(m.values?.[c.id]||0),0))}</td>`).join('')}<td class="totalCell">${money(sum)}</td><td colspan="2"></td></tr></tfoot></table></div>
   <div class="sheetHint">Tip: Shared columns are divided equally. Individual columns let you enter a different amount for each person. Tap PAID to mark a row green.</div>
  </section><div class="footnote">Your data is saved on this device.</div>
 </main><div id="toast" class="toast"></div>`;
 document.querySelector('#newGroup').onclick=newGroup;
 document.querySelector('#rename').onclick=()=>modal('Rename group','<label>Group name<input name="name" required maxlength="50" value="'+esc(g.name)+'"></label>','Save',f=>g.name=f.get('name').trim());
 document.querySelector('#groupSelect').onchange=e=>{state.active=e.target.value;save();render()};
 document.querySelector('#addMember').onclick=addMember;document.querySelector('#addColumn').onclick=addColumn;document.querySelector('#export').onclick=exportData;
 document.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>{const m=g.members.find(x=>x.id===b.dataset.pay);m.paid=!m.paid;save();render()});
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editMember(b.dataset.edit));
 document.querySelectorAll('[data-shared]').forEach(inp=>inp.onchange=()=>{g.shared[inp.dataset.shared]=Number(inp.value||0);save();render()});
 document.querySelectorAll('[data-column]').forEach(inp=>inp.onchange=()=>{const m=g.members.find(x=>x.id===inp.dataset.member);m.values||={};m.values[inp.dataset.column]=Number(inp.value||0);save();render()});
}
function newGroup(){modal('Create a group','<label>Group name<input name="name" required maxlength="50" placeholder="e.g. Friday Food Orders"></label>','Create group',f=>{const g={id:id(),name:f.get('name').trim(),members:[],columns:[{id:id(),name:'Delivery',mode:'shared'}],shared:{}};state.groups.push(g);state.active=g.id})}
function addMember(){const g=group();modal('Add a member','<label>Member name<input name="name" required maxlength="40" placeholder="e.g. Alex"></label><label>Order note (optional)<input name="notes" maxlength="120" placeholder="Burger meal, no onions"></label>','Add member',f=>g.members.push({id:id(),name:f.get('name').trim(),notes:f.get('notes').trim(),paid:false,values:{}}))}
function addColumn(){modal('Add expense column','<label>Column name<input name="name" required maxlength="30" placeholder="e.g. Drinks, Dessert"></label><label>How is it charged?<select name="mode"><option value="shared">Shared equally among members</option><option value="individual">Individual amount per member</option></select></label><label>Shared total amount (₱)<input name="amount" type="number" min="0" step=".01" value="0"></label>','Add column',f=>{const c={id:id(),name:f.get('name').trim(),mode:f.get('mode')};g.columns.push(c);if(c.mode==='shared')g.shared[c.id]=Number(f.get('amount')||0)})}
function editMember(mid){const g=group(),m=g.members.find(x=>x.id===mid);if(!m)return;modal('Edit member',`<label>Name<input name="name" required value="${esc(m.name)}"></label><label>Order note<input name="notes" value="${esc(m.notes)}"></label><button type="button" class="danger full" id="deleteMember">Remove member</button>`,'Save changes',f=>{m.name=f.get('name').trim();m.notes=f.get('notes').trim()});document.querySelector('#deleteMember').onclick=()=>{if(confirm('Remove '+m.name+' from this group?')){g.members=g.members.filter(x=>x.id!==mid);document.querySelector('.overlay')?.remove();dialog=null;save();render()}}}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='billsplitter-backup.json';a.click();URL.revokeObjectURL(a.href);toast('Backup exported')}
window.addEventListener('beforeunload',save);render();
