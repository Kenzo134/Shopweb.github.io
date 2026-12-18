'use strict';
/* EDIT YOUR STORE HERE. All entries below are sample inventory; replace prices,
   discounts, images, descriptions, variants and newArrival with real shop data.
   Put photos in assets/ and use relative paths, e.g. assets/black-tee.jpg.
   Each gallery item supports src + label. Remove sample detail images if unwanted. */
const STORE = { name: 'Mr.D The Fashion Hub', whatsapp: '918411033651', currency: 'INR', locale: 'en-IN', previewCatalog: true };
function gallery(key) {
  return [{src:'assets/'+key+'.webp',label:'Product view'}, {src:'assets/'+key+'-detail.webp',label:'Detail view (crop)'}];
}
const products = [
  {id:'c1',name:'Classic Cotton Tee',category:'Clothing',price:699,oldPrice:899,newArrival:true,images:gallery('tee'),variants:['S','M','L','XL'],description:'An easy crew-neck tee for everyday styling.'},
  {id:'c2',name:'Everyday Overshirt',category:'Clothing',price:1499,oldPrice:1799,newArrival:true,images:gallery('shirt'),variants:['S','M','L','XL'],description:'A warm neutral layer with a relaxed look.'},
  {id:'c3',name:'Relaxed Hoodie',category:'Clothing',price:1799,oldPrice:2199,newArrival:false,images:gallery('hoodie'),variants:['S','M','L','XL'],description:'An understated pullover for casual outfits.'},
  {id:'w1',name:'Classic Dial Watch',category:'Watches',price:2499,oldPrice:2999,newArrival:true,images:gallery('watch'),variants:['Black dial / brown strap'],description:'A classic analog watch look with a leather-style strap.'},
  {id:'w2',name:'Silver Everyday Watch',category:'Watches',price:2999,oldPrice:0,newArrival:false,images:gallery('silver'),variants:['Silver'],description:'A timeless silver-tone accessory.'},
  {id:'w3',name:'Minimal Sport Watch',category:'Watches',price:1999,oldPrice:2499,newArrival:false,images:gallery('sport'),variants:['Black'],description:'A sporty dark-toned watch for casual styling.'},
  {id:'s1',name:'Court Sneakers',category:'Shoes',price:2199,oldPrice:2799,newArrival:true,images:gallery('shoe'),variants:['UK 6','UK 7','UK 8','UK 9','UK 10'],description:'Neutral court-inspired sneakers with a clean profile.'},
  {id:'s2',name:'Daily Runner',category:'Shoes',price:2799,oldPrice:3299,newArrival:false,images:gallery('runner'),variants:['UK 6','UK 7','UK 8','UK 9','UK 10'],description:'A grey and cream athletic-inspired sneaker.'}
];
const $=id=>document.getElementById(id);
const cats=['All','Clothing','Watches','Shoes'];
const findProduct=id=>products.find(p=>p.id===id);
const money=n=>new Intl.NumberFormat(STORE.locale,{style:'currency',currency:STORE.currency,maximumFractionDigits:2,minimumFractionDigits:0}).format(n);
const esc=value=>(typeof value==='object'&&value!==null?'[invalid data]':String(value??'')).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeImage=src=>{try{const u=new URL(src,location.href);if(['http:','https:','file:'].includes(u.protocol))return esc(src)}catch{}return 'assets/placeholder.svg'};
const storage={get(key,defaultValue){try{return JSON.parse(localStorage.getItem(key))??defaultValue}catch{return defaultValue}},set(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}};
const key={cart:'mrd-cart-v1',wish:'mrd-wish-v1',reviews:'mrd-reviews-v1'};
let category='All', cart=storage.get(key.cart,[]), wish=storage.get(key.wish,[]), reviews=storage.get(key.reviews,[]);
cart=Array.isArray(cart)?cart.filter(x=>x&&findProduct(x.id)?.variants.includes(x.variant)&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=99):[];
wish=Array.isArray(wish)?[...new Set(wish.filter(id=>findProduct(id)))]:[];
reviews=Array.isArray(reviews)?reviews.filter(r=>r&&typeof r.name==='string'&&typeof r.comment==='string'&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5).slice(0,50):[];
let toastTimer;
function announce(message){$('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3200)}
function pic(p,source=p.images[0].src,label=p.name){return '<img src="'+safeImage(source)+'" alt="'+esc(label)+'" loading="lazy" data-fallback="assets/placeholder.svg">'}
function fallback(el){if(el.tagName==='IMG'&&!el.dataset.failed){el.dataset.failed='true';el.src=el.dataset.fallback||'assets/placeholder.svg'}}
document.addEventListener('error',e=>fallback(e.target),true);
// Catch any hero image that failed before the deferred script ran.
Array.from(document.images||[]).filter(el=>el.complete&&el.naturalWidth===0).forEach(fallback);
function wa(text){return 'https://wa.me/'+STORE.whatsapp+'?text='+encodeURIComponent(text)}
function prices(p){return '<p class="prices"><strong>'+money(p.price)+'</strong>'+(p.oldPrice>p.price?'<span class="old-price">'+money(p.oldPrice)+'</span>':'')+'</p>'}
function productCard(p){const saved=wish.includes(p.id);const off=p.oldPrice>p.price?Math.round(100*(1-p.price/p.oldPrice)):0;
return '<article class="product-card"><div class="product-photo"><button data-view="'+esc(p.id)+'" aria-label="View '+esc(p.name)+'">'+pic(p)+'</button><div class="badges">'+(p.newArrival?'<span class="badge">NEW</span>':'')+(off?'<span class="badge sale">-'+off+'%</span>':'')+'</div><button class="wish-btn" data-wish="'+esc(p.id)+'" aria-label="'+(saved?'Remove from':'Add to')+' wishlist: '+esc(p.name)+'" aria-pressed="'+saved+'">'+(saved?'♥':'♡')+'</button></div><div class="product-info"><span class="product-category">'+esc(p.category)+'</span><h3>'+esc(p.name)+'</h3>'+prices(p)+'<div class="card-actions"><button class="btn outline" data-view="'+esc(p.id)+'">Quick view</button><button class="btn primary" data-view="'+esc(p.id)+'">Add to Cart</button></div></div></article>'}
function renderFilters(){ $('filters').innerHTML=cats.map(c=>'<button type="button" data-filter="'+c+'" aria-pressed="'+(category===c)+'">'+c+'</button>').join('');}
function renderCatalog(){
  const query=$('search').value.trim().toLowerCase();
  let list=products.filter(p=>(category==='All'||p.category===category)&&[p.name,p.category,p.description,...p.variants].join(' ').toLowerCase().includes(query));
  const sort=$('sort').value;
  if(sort==='asc')list.sort((a,b)=>a.price-b.price);
  else if(sort==='desc')list.sort((a,b)=>b.price-a.price);
  else if(sort==='new')list.sort((a,b)=>Number(b.newArrival)-Number(a.newArrival));
  $('results').textContent=list.length+' product'+(list.length===1?'':'s')+(query?' matching “'+query+'”':'');
  $('products').innerHTML=list.length?list.map(productCard).join(''):'<div class="empty"><h3>No matching products</h3><p>Try another search or category.</p><button class="btn outline" data-reset>Clear filters</button></div>';
}
function renderNew(){const items=products.filter(p=>p.newArrival);$('newProducts').innerHTML=items.length?items.map(productCard).join(''):'<p class="subtle">New arrivals will be listed here.</p>'}
function renderCategories(){const keys={Clothing:'shirt',Watches:'watch',Shoes:'shoe'};$('categories').innerHTML=cats.slice(1).map(c=>'<a class="category-card" href="#catalog" data-category="'+c+'"><img src="assets/'+keys[c]+'.webp" data-fallback="assets/placeholder.svg" alt="'+c+' sample collection" loading="lazy"><div><span>'+c+'</span><span aria-hidden="true">↗</span></div></a>').join('')}
function applyCategory(cat,clearSearch=false){if(!cats.includes(cat))return;category=cat;if(clearSearch)$('search').value='';renderFilters();renderCatalog()}
function openDialog(id){const el=$(id);if(!el.open)el.showModal()}
function closeDialog(id){const el=$(id);if(el.open)el.close()}
function updateGallery(p,index){const img=p.images[index];if(!img)return;const main=$('galleryImage');main.removeAttribute('data-failed');main.src=img.src;main.alt=p.name+' — '+img.label;document.querySelectorAll('[data-image-index]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.imageIndex)===index)));$('galleryLabel').textContent=img.label}
function view(id){const p=findProduct(id);if(!p)return;closeDialog('wishlist');
  $('quickContent').innerHTML='<div class="quick-layout"><div><div class="gallery-main"><img id="galleryImage" src="'+safeImage(p.images[0].src)+'" data-fallback="assets/placeholder.svg" alt="'+esc(p.name)+'"></div><div class="gallery-thumbs" aria-label="Product photos">'+p.images.map((img,i)=>'<button data-image-index="'+i+'" aria-label="'+esc(img.label)+'" aria-pressed="'+(i===0)+'">'+pic(p,img.src,img.label)+'</button>').join('')+'</div><p id="galleryLabel" class="small subtle">'+esc(p.images[0].label)+'</p></div><div class="quick-info"><p class="kicker">'+esc(p.category)+'</p><h2 id="quickTitle">'+esc(p.name)+'</h2>'+prices(p)+'<p>'+esc(p.description)+'</p>'+(STORE.previewCatalog?'<p class="small subtle">Sample image and price. Confirm the actual item with the store.</p>':'')+'<label class="variant-label">Choose '+(p.category==='Watches'?'variant':'size')+'<select id="variant">'+p.variants.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'</select></label><button class="btn primary full" id="addToCart">Add to Cart</button><button class="btn outline full" id="saveQuick">'+(wish.includes(id)?'♥ Remove from wishlist':'♡ Save to wishlist')+'</button></div></div>';
  $('quickContent').querySelectorAll('[data-image-index]').forEach(b=>b.addEventListener('click',()=>updateGallery(p,Number(b.dataset.imageIndex))));
  $('addToCart').onclick=()=>{addToCart(id,$('variant').value);closeDialog('quick')};
  $('saveQuick').onclick=()=>{toggleWish(id);$('saveQuick').textContent=wish.includes(id)?'♥ Remove from wishlist':'♡ Save to wishlist'};
  openDialog('quick');
}
function addToCart(id,variant){const p=findProduct(id);if(!p||!p.variants.includes(variant))return;const line=cart.find(x=>x.id===id&&x.variant===variant);if(line)line.qty=Math.min(99,line.qty+1);else cart.push({id,variant,qty:1});updateCart();announce(p.name+' added to your bag')}
function subtotal(){return cart.reduce((sum,x)=>sum+findProduct(x.id).price*x.qty,0)}
function savedTotal(){return cart.reduce((sum,x)=>{const p=findProduct(x.id);return sum+Math.max(0,p.oldPrice-p.price)*x.qty},0)}
function updateCart(){
  storage.set(key.cart,cart);$('cartCount').textContent=cart.reduce((n,x)=>n+x.qty,0);$('subtotal').textContent=money(subtotal());$('saving').textContent=savedTotal()?'Sample discount savings: '+money(savedTotal()):'';$('checkout').disabled=!cart.length;
  $('cartItems').innerHTML=cart.length?cart.map((x,i)=>{const p=findProduct(x.id);return '<article class="line-item">'+pic(p)+'<div><h3>'+esc(p.name)+'</h3><p class="small subtle">'+esc(x.variant)+' · '+money(p.price)+'</p><strong>'+money(p.price*x.qty)+'</strong><div class="qty"><button data-adjust="'+i+'" data-delta="-1" aria-label="Decrease '+esc(p.name)+' quantity">−</button><span>'+x.qty+'</span><button data-adjust="'+i+'" data-delta="1" aria-label="Increase '+esc(p.name)+' quantity">+</button><button class="remove" data-remove="'+i+'">Remove</button></div></div></article>'}).join(''):'<div class="empty"><h3>Your bag is empty</h3><p>Discover the collection and add your favourites.</p><button class="btn outline" data-close="cart">Continue shopping</button></div>';
}
function adjustItem(index,delta){const line=cart[index];if(!line)return;line.qty=Math.min(99,line.qty+delta);if(line.qty<=0)cart.splice(index,1);updateCart()}
function toggleWish(id){if(!findProduct(id))return;wish=wish.includes(id)?wish.filter(x=>x!==id):[...wish,id];storage.set(key.wish,wish);updateWishlist();renderCatalog();renderNew();announce(wish.includes(id)?'Saved to wishlist':'Removed from wishlist')}
function updateWishlist(){
  $('wishCount').textContent=wish.length;$('wishItems').innerHTML=wish.length?wish.map(id=>{const p=findProduct(id);return '<article class="line-item">'+pic(p)+'<div><h3>'+esc(p.name)+'</h3>'+prices(p)+'<div class="qty"><button class="small-btn" data-view="'+esc(id)+'">Choose options</button><button class="remove" data-wish="'+esc(id)+'">Remove</button></div></div></article>'}).join(''):'<div class="empty"><h3>No saved products yet</h3><p>Tap the heart on a product to save it here.</p><button class="btn outline" data-close="wishlist">Continue shopping</button></div>';
}
/* Shared accounts and order requests. Firebase configuration is in firebase-config.js.
   No secret keys, passwords or customer details are saved by app.js in localStorage. */
const CHECKOUT = {
  promos: { MRD10: {percent:10,previewOnly:true} },
  states: ['Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal']
};
const ORDER_STATES={pending:'Pending review',confirmed:'Confirmed',preparing:'Preparing',out_for_delivery:'Out for delivery',delivered:'Delivered',ready_for_pickup:'Ready for pickup',collected:'Collected',cancelled:'Cancelled'};
const profileFields=['firstName','lastName','phone'];
let cloud=null,cloudError=null,errorText=e=>e?.message||'Please try again.',profile={},customerOrders=[],stopOrders=null,authMode='signin',activePromo='',checkoutInitialized=false,sendingOrder=false;
const profileName=()=>[profile.firstName,profile.lastName].filter(Boolean).join(' ');
function setProfileValue(form,includeEmail=false){profileFields.forEach(k=>{if(form.elements[k])form.elements[k].value=profile[k]||''});if(includeEmail)form.elements.email.value=cloud?.user?.email||''}
function setAuthStatus(text){$('authStatus').textContent=text}
function orderStatus(text,type=''){const el=$('orderStatus');el.textContent=text;el.className='small '+type}
function validPhone(value){return /^[+]?[0-9\s-]+$/.test(value)&&value.replace(/\D/g,'').length>=10&&value.replace(/\D/g,'').length<=15}
function validatePhone(input,optional=false){const v=input.value.trim();input.setCustomValidity((!v&&optional)||validPhone(v)?'':'Enter a valid phone number including 10–15 digits.');return input.reportValidity()}
function profileData(form){return Object.fromEntries(profileFields.map(k=>[k,form.elements[k].value.trim()]))}
function updateAccountUI(){
  const user=cloud?.user;const signed=Boolean(user);
  $('guestAccount').hidden=signed;$('signedAccount').hidden=!signed;$('verificationBox').hidden=!signed||user.emailVerified;
  $('accountButtonText').textContent=signed?'Account':'Sign in';
  $('authSubmit').disabled=!cloud;$('resetPassword').disabled=!cloud;
  $('cloudSetup').hidden=Boolean(cloud);
  $('signedEmail').textContent=signed?'Signed in as '+(user.email||''):'';
  $('checkoutProfileNotice').textContent=!cloud?'Online orders are not connected yet.':signed?user.emailVerified?(profileName()?'Signed in as '+profileName():'Signed in as '+user.email):'Verify your email to place an order.':'Sign in or create an account to submit your order.';
  $('checkoutProfileEdit').textContent=signed?'My account':'Sign in or create account';
  $('submitOrder').disabled=!cloud||!user||!user.emailVerified||sendingOrder||!cart.length;
  $('backToBag').disabled=sendingOrder;$('applyPromo').disabled=sendingOrder;$('checkoutProfileEdit').disabled=sendingOrder;
}
function renderHistory(){
  const list=[...customerOrders].sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
  $('requestHistory').innerHTML=list.length?list.map(r=>{
    const total=r.confirmedTotal??r.estimatedTotal;
    const date=r.createdAt?.toDate?.().toLocaleDateString(STORE.locale)||'Recently';
    const items=Array.isArray(r.items)?r.items.filter(i=>i&&typeof i==='object').map(i=>esc(typeof i.name==='string'?i.name:'Item')+' × '+esc(typeof i.qty==='number'?i.qty:'?')).join(', '):'';
    return '<div class="history-card"><strong>Order '+esc(r.id.slice(0,8).toUpperCase())+'</strong><p>'+esc(date)+' · '+(r.fulfillment==='pickup'?'Store pickup':'Delivery')+' · '+money(total)+(r.confirmedTotal==null?' estimated':' confirmed')+'</p><p>'+items+'</p><span class="order-state">'+esc(ORDER_STATES[r.status]||r.status||'Pending')+'</span><p class="small">Payment: '+esc(r.paymentStatus||'unpaid')+(r._pending?' · Syncing':'')+'</p>'+(r.customerNote?'<p>'+esc(r.customerNote)+'</p>':'')+'</div>'
  }).join(''):'<p class="small subtle">No order requests yet.</p>';
}
function openAccount(){updateAccountUI();if(cloudError)setAuthStatus(errorText(cloudError));openDialog('account')}
function selectAuthMode(mode){
  authMode=mode;const register=mode==='register';
  $('registerFields').hidden=!register;$('signInTab').setAttribute('aria-pressed',String(!register));$('registerTab').setAttribute('aria-pressed',String(register));
  const form=$('authForm');form.elements.firstName.required=register;form.elements.lastName.required=register;
  form.elements.password.autocomplete=register?'new-password':'current-password';$('authSubmit').textContent=register?'Create account':'Sign in';setAuthStatus('');
}
async function loadAccount(user){
  if(stopOrders){stopOrders();stopOrders=null}
  profile={};customerOrders=[];renderHistory();updateAccountUI();
  if(!user){$('profileForm').reset();$('authForm').reset();if($('order').open){$('orderForm').reset();orderStatus('Sign in again to place your order.');syncCheckout()}checkoutInitialized=false;return}
  const uid=user.uid;
  try{
    const loaded=await cloud.readProfile();
    if(cloud.user?.uid!==uid)return;
    profile=loaded||{};setProfileValue($('profileForm'));if($('order').open&&!checkoutInitialized){setProfileValue($('orderForm'),true);checkoutInitialized=true}updateAccountUI();
    stopOrders=cloud.listenCustomerOrders(rows=>{if(cloud.user?.uid!==uid)return;customerOrders=rows;renderHistory()},err=>{if(cloud.user?.uid===uid)setAuthStatus(errorText(err))});
  }catch(err){if(cloud.user?.uid===uid)setAuthStatus(errorText(err))}
}
function initializeAccount(){
  $('accountOpen').onclick=openAccount;$('checkoutProfileEdit').onclick=openAccount;
  $('signInTab').onclick=()=>selectAuthMode('signin');$('registerTab').onclick=()=>selectAuthMode('register');
  $('authForm').elements.phone.addEventListener('input',e=>e.target.setCustomValidity(''));
  $('profileForm').elements.phone.addEventListener('input',e=>e.target.setCustomValidity(''));
  $('authForm').addEventListener('submit',async e=>{
    e.preventDefault();if(!cloud)return;const f=e.currentTarget;const email=f.elements.email.value.trim(),password=f.elements.password.value;const register=authMode==='register';
    const details=profileData(f);
    if(register&&(!details.firstName||!details.lastName||!validatePhone(f.elements.phone,true))){setAuthStatus('Enter your name and a valid phone number (optional).');return}
    $('authSubmit').disabled=true;setAuthStatus(register?'Creating account…':'Signing in…');
    try{
      if(register){
        await cloud.register(email,password);await cloud.saveProfile(details);profile=details;setProfileValue($('profileForm'));await cloud.sendVerification();
        setAuthStatus('Account created. Check your inbox to verify your email before ordering.');
      }else{await cloud.signIn(email,password);setAuthStatus('Signed in.')}
      f.elements.password.value='';checkoutInitialized=false;
      if($('order').open&&cloud.user){setProfileValue($('orderForm'),true);checkoutInitialized=true}
    }catch(err){setAuthStatus(errorText(err))}finally{$('authSubmit').disabled=!cloud;updateAccountUI()}
  });
  $('resetPassword').onclick=async()=>{if(!cloud)return;const email=$('authForm').elements.email;if(!email.value||!email.reportValidity()){setAuthStatus('Enter your email address first.');return}try{await cloud.resetPassword(email.value.trim());setAuthStatus('If your account exists, a password reset email will arrive shortly.')}catch(err){setAuthStatus(errorText(err))}};
  $('profileForm').addEventListener('submit',async e=>{
    e.preventDefault();if(!cloud?.user)return;const f=e.currentTarget,d=profileData(f);if(!d.firstName||!d.lastName||!validatePhone(f.elements.phone,true))return;
    $('saveProfile').disabled=true;try{await cloud.saveProfile(d);profile=d;setAuthStatus('Profile saved to the shop database.');if($('order').open){setProfileValue($('orderForm'),true);checkoutInitialized=true}updateAccountUI()}catch(err){setAuthStatus(errorText(err))}finally{$('saveProfile').disabled=false}
  });
  $('signOut').onclick=async()=>{try{await cloud?.logout();setAuthStatus('Signed out.');checkoutInitialized=false;updateAccountUI()}catch(err){setAuthStatus(errorText(err))}};
  $('sendVerification').onclick=async()=>{try{await cloud.sendVerification();setAuthStatus('Verification email sent. Check your inbox.')}catch(err){setAuthStatus(errorText(err))}};
  $('refreshVerification').onclick=async()=>{try{const user=await cloud.refreshUser();updateAccountUI();setAuthStatus(user.emailVerified?'Email verified. You can now place orders.':'Email not yet verified. Check your inbox and click the link.')}catch(err){setAuthStatus(errorText(err))}};
  updateAccountUI();renderHistory();
  import('./firebase-store.js').then(async mod=>{errorText=mod.friendlyError;cloud=await mod.connectStore();cloud.onAuth(loadAccount);updateAccountUI()}).catch(err=>{cloudError=err;updateAccountUI();setAuthStatus(errorText(err))});
}
function valuesFromForm(form){return Object.fromEntries(new FormData(form).entries())}
function orderChoice(group){return $('orderForm').elements[group].value}
function selectedFulfillment(){return orderChoice('fulfillment')==='pickup'?'pickup':'delivery'}
function discountAmount(code=activePromo,amount=subtotal()){
  const promo=Object.hasOwn(CHECKOUT.promos,code)?CHECKOUT.promos[code]:null;
  if(!promo||(promo.previewOnly&&!STORE.previewCatalog))return 0;
  return Math.round(amount*promo.percent)/100;
}
function orderTotal(){return Math.max(0,Math.round((subtotal()-discountAmount())*100)/100)}
function syncCheckout(){
  const form=$('orderForm'),delivery=selectedFulfillment()==='delivery';$('deliveryFields').hidden=!delivery;
  ['country','address','address2','city','state','pin'].forEach(k=>{form.elements[k].disabled=!delivery});
  const cod=form.querySelector('[name="payment"][value="cod"]'),store=form.querySelector('[name="payment"][value="store"]');
  cod.disabled=!delivery;store.disabled=delivery;if(!delivery&&cod.checked)store.checked=true;if(delivery&&store.checked)cod.checked=true;
  const addressEntered=Boolean(form.elements.address.value.trim()&&form.elements.city.value.trim()&&form.elements.state.value&&/^[1-9][0-9]{5}$/.test(form.elements.pin.value));
  $('shippingNotice').textContent=!delivery?'Store pickup · Collect at Mr.D The Fashion Hub, Mundhwa, Pune.':addressEntered?'Home delivery requested to PIN '+form.elements.pin.value+'. The shop will confirm availability and shipping charges.':'Enter your delivery address. Shipping charges and availability will be confirmed by the store.';
  const payment=orderChoice('payment');
  $('paymentExplanation').textContent=payment==='online'?'Your online payment preference will appear in the admin dashboard. No payment gateway is connected and no money is charged.':payment==='store'?'Pay at the shop when collecting your confirmed order.':'Cash on delivery is a request, subject to availability. No payment is taken now.';
  renderOrderSummary();updateAccountUI();
}
function renderOrderSummary(){
  const n=cart.reduce((sum,x)=>sum+x.qty,0);$('summaryCount').textContent=n+' item'+(n===1?'':'s');
  $('orderSummary').innerHTML=cart.map(x=>{const p=findProduct(x.id);return '<article class="checkout-item">'+pic(p)+'<div><h4>'+esc(p.name)+'</h4><small>'+esc(x.variant)+' · Qty '+x.qty+'</small></div><strong>'+money(p.price*x.qty)+'</strong></article>'}).join('');
  $('summarySubtotal').textContent=money(subtotal());const discount=discountAmount();$('summaryDiscountRow').hidden=!discount;$('summaryCode').textContent=activePromo?'('+activePromo+')':'';$('summaryDiscount').textContent='−'+money(discount);
  const delivery=selectedFulfillment()==='delivery';$('summaryShipping').textContent=delivery?'To be confirmed':'Free pickup';$('summaryTotal').textContent=money(orderTotal());
  $('totalNote').textContent=delivery?'Excludes unconfirmed shipping charges and any applicable taxes not included in listed prices. Final amount confirmed by the shop.':'Excludes any applicable taxes not included in listed prices. Final amount confirmed by the shop.';
}
function applyPromo(){
  const candidate=$('promoInput').value.trim().toUpperCase();
  if(!candidate){activePromo='';$('promoStatus').textContent='Discount removed.'}
  else if(discountAmount(candidate)>0){activePromo=candidate;$('promoStatus').textContent=(CHECKOUT.promos[candidate].previewOnly?'Demo code ':'Code ')+candidate+' applied. Savings '+money(discountAmount())+'.'}
  else{activePromo='';$('promoStatus').textContent='That code is not valid for this order.'}
  renderOrderSummary();orderStatus('');
}
function showOrder(){
  if(!cart.length)return;closeDialog('cart');if(!checkoutInitialized&&cloud?.user){setProfileValue($('orderForm'),true);checkoutInitialized=true}
  orderStatus(!cloud?'Ordering unavailable until the shop connects its database.':'');syncCheckout();openDialog('order');
}
function createPayload(form){
  const d=valuesFromForm(form),pickup=d.fulfillment==='pickup';
  return {firstName:d.firstName.trim(),lastName:d.lastName.trim(),phone:d.phone.trim(),
    fulfillment:pickup?'pickup':'delivery',
    address:{line1:pickup?'':d.address.trim(),line2:pickup?'':(d.address2||'').trim(),city:pickup?'':d.city.trim(),state:pickup?'':d.state,pin:pickup?'':d.pin,country:'India'},
    paymentPreference:d.payment,
    items:cart.map(x=>{const p=findProduct(x.id);return {productId:p.id,name:p.name,variant:x.variant,qty:x.qty,unitPrice:p.price,lineTotal:p.price*x.qty}}),
    subtotal:subtotal(),discount:discountAmount(),discountCode:activePromo,estimatedTotal:orderTotal(),notes:(d.notes||'').trim(),catalogPreview:STORE.previewCatalog
  };
}
function initializeCheckout(){
  const form=$('orderForm');$('order').addEventListener('cancel',e=>{if(sendingOrder)e.preventDefault()});$('state').innerHTML='<option value="">Select state / UT</option>'+CHECKOUT.states.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join('');$('state').value='Maharashtra';
  form.elements.email.readOnly=true;form.elements.email.removeAttribute('placeholder');form.elements.email.setAttribute('placeholder','Sign in to set your email');
  $('promoHint').hidden=!(STORE.previewCatalog&&CHECKOUT.promos.MRD10?.previewOnly);
  form.addEventListener('input',e=>{if(e.target.name==='phone')e.target.setCustomValidity('');if(!sendingOrder){orderStatus('');syncCheckout()}});
  form.addEventListener('change',()=>{if(!sendingOrder){orderStatus('');syncCheckout()}});
  $('applyPromo').onclick=applyPromo;$('promoInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyPromo()}});
  $('backToBag').onclick=()=>{if(!sendingOrder){closeDialog('order');openDialog('cart')}};
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(sendingOrder||!cart.length)return;if(!cloud?.user){openAccount();return}
    if(!cloud.user.emailVerified){orderStatus('Verify your email before ordering.','error');openAccount();return}
    if(!validatePhone(form.elements.phone)||!form.elements.firstName.value.trim()||!form.elements.lastName.value.trim()){orderStatus('Please enter a valid name and phone.','error');return}
    if(selectedFulfillment()==='delivery'&&(!form.elements.address.value.trim()||!form.elements.city.value.trim())){orderStatus('Please enter your delivery address and city.','error');return}
    if(cart.length>30){orderStatus('Please limit each request to 30 different product variants.','error');return}
    const payload=createPayload(form);const uid=cloud.user.uid;
    sendingOrder=true;updateAccountUI();orderStatus('Submitting to the shop dashboard. Please wait…');
    try{
      const id=await cloud.createOrder(payload);
      // Only clear after a confirmed Firestore write. Preserve cart if a different account signed in.
      if(cloud.user?.uid===uid){for(const item of payload.items){const line=cart.find(x=>x.id===item.productId&&x.variant===item.variant);if(line)line.qty-=item.qty}cart=cart.filter(x=>x.qty>0);activePromo='';$('promoInput').value='';$('promoStatus').textContent='';updateCart();renderOrderSummary();}
      orderStatus('Order '+id.slice(0,8).toUpperCase()+' submitted. The shop can now see your request. Track it in My Account.','success');
      announce('Order request saved. No payment was taken.');
    }catch(err){orderStatus(errorText(err),'error')}finally{sendingOrder=false;updateAccountUI()}
  });
}
initializeAccount();initializeCheckout();
function renderReviews(){
  $('reviews').innerHTML=reviews.length?reviews.map((r,i)=>'<article class="review-card"><div class="stars" aria-label="'+r.rating+' out of 5 stars">'+('★'.repeat(r.rating)+'☆'.repeat(5-r.rating))+'</div><strong>'+esc(r.name)+'</strong><p>'+esc(r.comment)+'</p><div class="qty"><a class="small-btn" href="'+esc(wa('Review for '+STORE.name+'\nName: '+r.name+'\nRating: '+r.rating+'/5\n'+r.comment))+'" target="_blank" rel="noopener noreferrer">Send to shop ↗</a><button class="remove" data-review-delete="'+i+'">Remove local review</button></div></article>').join(''):'<div class="empty"><h3>Be the first to leave feedback</h3><p>No customer reviews have been added on this device yet.</p></div>';
}
$('reviewForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);reviews.unshift({name:String(f.get('name')).trim(),comment:String(f.get('comment')).trim(),rating:Number(f.get('rating'))});reviews=reviews.slice(0,50);storage.set(key.reviews,reviews);renderReviews();e.currentTarget.reset();closeDialog('review');announce('Review saved on this device')});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-category],[data-filter],[data-view],[data-wish],[data-close],[data-adjust],[data-remove],[data-reset],[data-review-delete]');
  if(!b)return;
  if(b.dataset.category)applyCategory(b.dataset.category,true);
  if(b.dataset.filter)applyCategory(b.dataset.filter);
  if(b.dataset.view)view(b.dataset.view);
  if(b.dataset.wish)toggleWish(b.dataset.wish);
  if(b.dataset.close&&!(b.dataset.close==='order'&&sendingOrder))closeDialog(b.dataset.close);
  if(b.dataset.adjust!==undefined)adjustItem(Number(b.dataset.adjust),Number(b.dataset.delta));
  if(b.dataset.remove!==undefined){cart.splice(Number(b.dataset.remove),1);updateCart()}
  if(b.dataset.reset!==undefined){$('sort').value='featured';applyCategory('All',true)}
  if(b.dataset.reviewDelete!==undefined){reviews.splice(Number(b.dataset.reviewDelete),1);storage.set(key.reviews,reviews);renderReviews()}
});
$('search').addEventListener('input',()=>{if(category!=='All'){category='All';renderFilters()}renderCatalog()});
$('search').addEventListener('keydown',e=>{if(e.key==='Enter')$('catalog').scrollIntoView({behavior:'smooth'})});
$('sort').addEventListener('change',renderCatalog);
$('cartOpen').onclick=()=>openDialog('cart');$('wishlistOpen').onclick=()=>openDialog('wishlist');$('checkout').onclick=showOrder;$('reviewOpen').onclick=()=>openDialog('review');
$('year').textContent=new Date().getFullYear();
renderCategories();renderFilters();renderCatalog();renderNew();updateCart();updateWishlist();renderReviews();
