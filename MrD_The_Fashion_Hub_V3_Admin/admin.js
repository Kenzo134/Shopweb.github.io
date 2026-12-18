import {connectStore,friendlyError} from './firebase-store.js';
const $=id=>document.getElementById(id);
const esc=v=>(typeof v==='object'&&v!==null?'[invalid data]':String(v??'')).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>typeof n==='number'&&Number.isFinite(n)?new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n):'—';
const date=t=>t?.toDate?.().toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})||'—';
const statuses={pending:'Pending review',confirmed:'Confirmed',preparing:'Preparing',out_for_delivery:'Out for delivery',delivered:'Delivered',ready_for_pickup:'Ready for pickup',collected:'Collected',cancelled:'Cancelled'};
const paymentNames={cod:'Cash on delivery',store:'Pay at store',online:'Online payment requested'};
const badge=(state,labels=statuses)=>'<span class="state-badge" data-state="'+esc(state)+'">'+esc(labels[state]||state||'Unknown')+'</span>';
const name=r=>[r.firstName,r.lastName].filter(Boolean).join(' ')||'Unnamed customer';
let cloud=null,orders=[],customers=[],unsubOrders=null,unsubCustomers=null,activeOrder=null,epoch=0,ordersLoaded=false,customersLoaded=false;
function setGate(message){$('gateStatus').textContent=message}
function stopData(){unsubOrders?.();unsubCustomers?.();unsubOrders=unsubCustomers=null;orders=[];customers=[];activeOrder=null;ordersLoaded=customersLoaded=false;$('orderDetail').close?.();$('dashboard').hidden=true;$('gate').hidden=false;$('detailContent').innerHTML='';$('updateForm').reset();$('ordersTable').innerHTML='';$('customersTable').innerHTML='';$('recentOrders').innerHTML='';$('adminEmail').textContent='';for(const id of ['pendingMetric','deliveryMetric','pickupMetric','customerMetric','paidMetric'])$(id).textContent='—'}
function reportError(err){if(err?.code==='permission-denied'||err?.code==='firestore/permission-denied'){++epoch;stopData();$('loginForm').hidden=Boolean(cloud?.user);$('adminLogoutGate').hidden=!cloud?.user;$('recheck').hidden=!cloud?.user;setGate('Staff access denied or revoked. Recheck your permissions.');return}$('dashError').textContent=friendlyError(err);$('dashError').hidden=false;$('liveState').textContent='Connection issue';}
function trackConnection(fromCache){$('liveState').textContent=fromCache?'Cached · reconnecting':'Live database';}
function switchTab(tab){const panels={overview:'overviewPanel',orders:'ordersPanel',customers:'customersPanel'};if(!panels[tab])return;Object.entries(panels).forEach(([k,id])=>$(id).hidden=k!==tab);document.querySelectorAll('.admin-nav').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-pressed',String(b.dataset.tab===tab))});$('dashTitle').textContent={overview:'Overview',orders:'Order requests',customers:'Customers'}[tab]}
function table(rows){
  if(!rows.length)return '<div class="empty"><h3>No matching requests</h3><p>New orders appear here after customers submit checkout.</p></div>';
  return '<table class="admin-table"><thead><tr><th>Order / Date</th><th>Customer</th><th>Delivery / Pickup</th><th>Status</th><th>Payment</th><th>Total</th><th>Action</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><strong>'+esc(r.id.slice(0,8).toUpperCase())+'</strong><small>'+esc(date(r.createdAt))+'</small></td><td>'+esc(name(r))+'<small>'+esc(r.phone)+'</small></td><td>'+ (r.fulfillment==='pickup'?'Store pickup':esc([r.address?.city,r.address?.pin].filter(Boolean).join(' · '))||'Delivery')+'</td><td>'+badge(r.status)+(r._pending?'<small>Syncing…</small>':'')+'</td><td>'+badge(r.paymentStatus,{paid:'Paid',unpaid:'Unpaid',refunded:'Refunded'})+'</td><td><strong>'+money(r.confirmedTotal??r.estimatedTotal)+'</strong><small>'+(r.confirmedTotal==null?'Est.':'Confirmed')+'</small></td><td><button type="button" class="small-btn" data-order="'+esc(r.id)+'">View ↗</button></td></tr>').join('')+'</tbody></table>';
}
function renderOrders(){
  const q=$('orderSearch').value.trim().toLowerCase(),f=$('fulfillmentFilter').value,s=$('statusFilter').value;
  const list=orders.filter(r=>(f==='all'||r.fulfillment===f)&&(s==='all'||r.status===s)&&[r.id,r.firstName,r.lastName,r.phone,r.email,r.address?.city,r.address?.pin].join(' ').toLowerCase().includes(q));
  $('orderCount').textContent=ordersLoaded?list.length+' of '+orders.length+' loaded requests':'Loading requests…';$('ordersTable').innerHTML=ordersLoaded?table(list):'<p>Loading…</p>';$('recentOrders').innerHTML=ordersLoaded?table(orders.slice(0,5)):'<p>Loading…</p>';
  $('pendingMetric').textContent=ordersLoaded?orders.filter(r=>r.status==='pending').length:'—';$('deliveryMetric').textContent=ordersLoaded?orders.filter(r=>r.fulfillment==='delivery'&&r.status!=='cancelled').length:'—';$('pickupMetric').textContent=ordersLoaded?orders.filter(r=>r.fulfillment==='pickup'&&r.status!=='cancelled').length:'—';
  $('paidMetric').textContent=ordersLoaded?money(orders.filter(r=>r.paymentStatus==='paid'&&typeof r.confirmedTotal==='number').reduce((n,r)=>n+r.confirmedTotal,0)):'—';
}
function renderCustomers(){
  $('customerMetric').textContent=customersLoaded?customers.length:'—';const q=$('customerSearch').value.trim().toLowerCase();const list=customers.filter(r=>[r.firstName,r.lastName,r.email,r.phone].join(' ').toLowerCase().includes(q));
  $('customersTable').innerHTML=!customersLoaded?'<p>Loading…</p>':!list.length?'<div class="empty"><h3>No matching customer profiles</h3><p>Saved profiles appear here.</p></div>':'<table class="admin-table"><thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Updated</th><th>Action</th></tr></thead><tbody>'+list.map(r=>'<tr><td><strong>'+esc(name(r))+'</strong></td><td>'+esc(r.email)+'</td><td>'+esc(r.phone||'—')+'</td><td>'+esc(date(r.updatedAt))+'</td><td><button type="button" class="small-btn" data-customer="'+esc(r.id)+'">View requests ↗</button></td></tr>').join('')+'</tbody></table>';
}
function openRequest(id){
  const r=orders.find(o=>o.id===id);if(!r)return;activeOrder=r.id;const a=r.address||{};
  const items=Array.isArray(r.items)?r.items.filter(i=>i&&typeof i==='object').map(i=>'<div class="detail-line"><span>'+esc(i.name||i.productId||'Item')+' · '+esc(i.variant)+' × '+esc(i.qty)+'</span><strong>'+money(i.lineTotal)+'</strong></div>').join(''):'';
  $('detailContent').innerHTML='<p class="kicker">ORDER REQUEST</p><div class="detail-head"><h2 id="detailTitle">'+esc(r.id.slice(0,8).toUpperCase())+'</h2>'+badge(r.status)+'</div><p class="small subtle">'+esc(date(r.createdAt))+(r.catalogPreview?' · Sample catalog request':'')+'</p><div class="detail-grid"><div class="detail-box"><h3>Customer</h3><p><strong>'+esc(name(r))+'</strong></p><p>'+esc(r.email)+'</p><p>'+esc(r.phone)+'</p></div><div class="detail-box"><h3>'+(r.fulfillment==='pickup'?'Store pickup':'Delivery address')+'</h3><p>'+(r.fulfillment==='pickup'?'Mr.D The Fashion Hub, Mundhwa, Pune':[a.line1,a.line2,a.city,a.state,a.pin,a.country].filter(Boolean).map(esc).join(', '))+'</p><p><strong>Preferred payment:</strong> '+esc(paymentNames[r.paymentPreference]||r.paymentPreference)+'</p></div></div><h3>Requested products</h3><div class="detail-items">'+(items||'<p>No readable items — manually verify.</p>')+'</div><div class="detail-totals"><span>Subtotal '+money(r.subtotal)+'<br>Discount '+money(r.discount)+' '+esc(r.discountCode||'')+'</span><strong>Estimated: '+money(r.estimatedTotal)+'</strong></div><p class="small subtle">Delivery and any applicable extra tax not yet confirmed.</p>'+(r.notes?'<p><strong>Customer notes:</strong> '+esc(r.notes)+'</p>':'');
  const allowed=['pending','confirmed','preparing',...(r.fulfillment==='pickup'?['ready_for_pickup','collected']:['out_for_delivery','delivered']),'cancelled'];$('detailStatus').innerHTML=allowed.map(s=>'<option value="'+s+'">'+statuses[s]+'</option>').join('');
  const form=$('updateForm');form.elements.status.value=r.status;form.elements.paymentStatus.value=r.paymentStatus;form.elements.confirmedTotal.value=r.confirmedTotal??'';form.elements.customerNote.value=r.customerNote||'';$('detailStatusMessage').textContent='';if(!$('orderDetail').open)$('orderDetail').showModal();
}
async function checkAccess(user){
  const my=++epoch;stopData();$('loginForm').hidden=Boolean(user);$('adminLogoutGate').hidden=!user;$('recheck').hidden=!user;
  if(!user){setGate('Sign in with your authorized staff account.');return}
  setGate('Checking staff permission…');
  try{
    const allowed=await cloud.isAdmin();if(my!==epoch)return;
    if(!allowed){setGate('Access denied. Ask the Firebase project owner to add your verified account UID to the admins collection.');return}
    $('gate').hidden=true;$('dashboard').hidden=false;$('adminEmail').textContent=user.email;$('dashError').hidden=true;switchTab('overview');renderOrders();renderCustomers();
    unsubOrders=cloud.listenOrders((rows,cached)=>{if(my!==epoch)return;orders=rows;ordersLoaded=true;trackConnection(cached);renderOrders()},err=>{if(my===epoch)reportError(err)});
    unsubCustomers=cloud.listenProfiles((rows,cached)=>{if(my!==epoch)return;customers=rows;customersLoaded=true;trackConnection(cached);renderCustomers()},err=>{if(my===epoch)reportError(err)});
  }catch(err){if(my===epoch)setGate(friendlyError(err))}
}
$('statusFilter').innerHTML='<option value="all">All statuses</option>'+Object.entries(statuses).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();if(!cloud)return;const f=e.currentTarget;$('loginButton').disabled=true;setGate('Signing in…');try{await cloud.signIn(f.elements.email.value.trim(),f.elements.password.value);f.elements.password.value=''}catch(err){setGate(friendlyError(err))}finally{$('loginButton').disabled=false}});
$('adminLogout').onclick=$('adminLogoutGate').onclick=async()=>{try{await cloud?.logout()}catch(err){reportError(err)}};
$('recheck').onclick=()=>checkAccess(cloud?.user);
$('orderSearch').addEventListener('input',renderOrders);$('fulfillmentFilter').addEventListener('change',renderOrders);$('statusFilter').addEventListener('change',renderOrders);$('customerSearch').addEventListener('input',renderCustomers);
$('closeDetail').onclick=()=>$('orderDetail').close();
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab],[data-order],[data-customer]');if(!b)return;if(b.dataset.tab)switchTab(b.dataset.tab);if(b.dataset.order)openRequest(b.dataset.order);if(b.dataset.customer){const r=customers.find(c=>c.id===b.dataset.customer);if(r){$('orderSearch').value=r.email||name(r);$('statusFilter').value='all';$('fulfillmentFilter').value='all';switchTab('orders');renderOrders()}}});
$('updateForm').addEventListener('submit',async e=>{
  e.preventDefault();if(!activeOrder||!cloud)return;const f=e.currentTarget,d=new FormData(f),id=activeOrder;const totalText=d.get('confirmedTotal'),confirmedTotal=totalText===''?null:Number(totalText);
  if(confirmedTotal!==null&&(!Number.isFinite(confirmedTotal)||confirmedTotal<0)){ $('detailStatusMessage').textContent='Enter a valid total.';return }
  if(d.get('paymentStatus')!=='unpaid'&&confirmedTotal===null){$('detailStatusMessage').textContent='Verify and enter the final total before recording a payment.';return}
  $('saveOrder').disabled=true;$('detailStatusMessage').textContent='Saving…';
  try{await cloud.updateOrder(id,{status:d.get('status'),paymentStatus:d.get('paymentStatus'),confirmedTotal,customerNote:d.get('customerNote').trim()});if(activeOrder===id)$('detailStatusMessage').textContent='Saved. The customer can see the updated status in their account.'}catch(err){if(activeOrder===id)$('detailStatusMessage').textContent=friendlyError(err)}finally{$('saveOrder').disabled=false}
});
try{cloud=await connectStore({adminSession:true});$('loginButton').disabled=false;cloud.onAuth(checkAccess)}catch(err){setGate(friendlyError(err));$('loginButton').disabled=true}
