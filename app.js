'use strict';
const products=[
 {id:'trace',name:'The Trace Tee',category:'tee',color:'Washed charcoal',price:1299,photo:0,sizes:['XS','S','M','L','XL'],desc:'A boxy oversized silhouette, washed charcoal finish, and an abstract registration graphic. A quiet signature.'},
 {id:'void',name:'The Void Tee',category:'tee',color:'Bone white',price:1299,photo:1,sizes:['XS','S','M','L','XL'],desc:'A restrained bone-white palette with an off-center forensic-inspired graphic. Designed around space and contrast.'},
 {id:'field',name:'Field Cargo',category:'bottom',color:'Dark olive',price:2499,photo:2,sizes:['28','30','32','34','36'],desc:'A relaxed utility silhouette with deep cargo pockets, wide legs, and muted olive tones. Function without excess.'},
 {id:'shadow',name:'Shadow Zip',category:'layer',color:'Washed black',price:2999,photo:3,sizes:['S','M','L','XL'],desc:'A heavy-looking zip layer with a relaxed fit, understated details, and a worn-in graphite finish. An everyday uniform.'}
];
const money=n=>'₹'+n.toLocaleString('en-IN');
const grid=document.querySelector('#product-grid'), productDialog=document.querySelector('#product-dialog'), bagDialog=document.querySelector('#bag-dialog'), toast=document.querySelector('#toast');
let bag=[];try{const saved=JSON.parse(localStorage.getItem('4n6ick-bag')||'[]');if(Array.isArray(saved))bag=saved.filter(x=>products.some(p=>p.id===x.id&&p.sizes.includes(x.size))&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=20)}catch{}
let toastTimer,selectedSize,currentProduct;
function announce(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2600)}
function persist(){try{localStorage.setItem('4n6ick-bag',JSON.stringify(bag))}catch{};renderBag()}
function renderCards(){grid.innerHTML=products.map(p=>`<article class="product-card" data-category="${p.category}"><button class="product-image-button" data-product="${p.id}" aria-label="View ${p.name}"><div class="product-photo photo-${p.photo}" role="img" aria-label="${p.name}, ${p.color}"></div><span class="piece-index">0${p.photo+1} / 04</span><span class="product-add" aria-hidden="true">＋</span></button><div class="product-info"><div><a class="product-name" href="#collection" data-product="${p.id}">${p.name}</a><p class="product-color">${p.color}</p></div><span class="price">${money(p.price)}</span></div></article>`).join('')}
function renderBag(){
 document.querySelector('.bag-count').textContent=bag.reduce((n,x)=>n+x.qty,0);
 document.querySelector('.bag-trigger').setAttribute('aria-label',`Open your bag, ${bag.reduce((n,x)=>n+x.qty,0)} pieces`);
 const items=document.querySelector('#bag-items');
 items.innerHTML=bag.length?bag.map((x,i)=>{const p=products.find(p=>p.id===x.id);return `<div class="bag-row"><div class="product-photo photo-${p.photo}" role="img" aria-label="${p.name}"></div><div><h3>${p.name}</h3><p>${p.color} · Size ${x.size}</p><div class="bag-controls"><button data-qty="-1" data-index="${i}" aria-label="Decrease ${p.name} quantity">−</button><span>${x.qty}</span><button data-qty="1" data-index="${i}" aria-label="Increase ${p.name} quantity">+</button><button class="remove" data-remove="${i}">Remove</button></div></div><strong>${money(p.price*x.qty)}</strong></div>`}).join(''):'<p class="bag-empty">Your bag is empty. Explore the collection and save your favorite pieces here.</p>';
 document.querySelector('#bag-total').textContent=money(bag.reduce((sum,x)=>sum+products.find(p=>p.id===x.id).price*x.qty,0));
}
function openProduct(id){const p=products.find(p=>p.id===id);if(!p)return;currentProduct=p;selectedSize=null;
 document.querySelector('#product-detail').innerHTML=`<div class="product-detail-layout"><div class="product-photo detail-photo photo-${p.photo}" role="img" aria-label="${p.name}"></div><div class="detail-content"><button class="close" data-close aria-label="Close product">×</button><p class="eyebrow"><span class="marker"></span> DROP 01 / 0${p.photo+1}</p><h2 id="product-title">${p.name.toUpperCase()}.</h2><div class="detail-price">${money(p.price)} <span class="product-color">/ ${p.color}</span></div><p class="detail-desc">${p.desc}</p><p class="detail-label" id="size-label">Select size</p><div class="size-list" aria-labelledby="size-label" role="group">${p.sizes.map(s=>`<button data-size="${s}" aria-pressed="false">${s}</button>`).join('')}</div><button class="btn dark" id="add-to-bag">Add to bag <span>↗</span></button><p class="detail-note" id="size-feedback" role="status">Concept preview · no orders or payments.</p></div></div>`;
 productDialog.showModal();
}
renderCards();renderBag();
document.addEventListener('click',e=>{
 const product=e.target.closest('[data-product]');if(product){e.preventDefault();openProduct(product.dataset.product);return}
 const filter=e.target.closest('[data-filter]');if(filter){const cat=filter.dataset.filter;document.querySelectorAll('.filter').forEach(b=>{const active=b===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)});let n=0;grid.querySelectorAll('.product-card').forEach(card=>{card.hidden=cat!=='all'&&card.dataset.category!==cat;if(!card.hidden)n++});document.querySelector('.item-count').textContent=String(n).padStart(2,'0')+(n===1?' PIECE':' PIECES');return}
 const size=e.target.closest('[data-size]');if(size){selectedSize=size.dataset.size;productDialog.querySelectorAll('[data-size]').forEach(b=>{const active=b===size;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active)});document.querySelector('#size-feedback').textContent='Concept preview · no orders or payments.';return}
 if(e.target.closest('#add-to-bag')){if(!selectedSize){document.querySelector('#size-feedback').textContent='Please choose a size first.';productDialog.querySelector('[data-size]').focus();return}const existing=bag.find(x=>x.id===currentProduct.id&&x.size===selectedSize);if(existing){if(existing.qty>=20){announce('Maximum of 20 per size.');return}existing.qty++}else bag.push({id:currentProduct.id,size:selectedSize,qty:1});persist();productDialog.close();announce(currentProduct.name+' added to your bag');return}
 if(e.target.closest('.bag-trigger')){bagDialog.showModal();return}
 const qty=e.target.closest('[data-qty]');if(qty){const i=Number(qty.dataset.index);if(bag[i]){bag[i].qty=Math.min(20,bag[i].qty+Number(qty.dataset.qty));if(bag[i].qty<=0)bag.splice(i,1);persist()}return}
 const remove=e.target.closest('[data-remove]');if(remove){bag.splice(Number(remove.dataset.remove),1);persist();return}
 if(e.target.closest('[data-close]')){e.target.closest('dialog')?.close();return}
 if(e.target===productDialog||e.target===bagDialog){e.target.close()}
});
const menuToggle=document.querySelector('.menu-toggle'), mobileNav=document.querySelector('#mobile-nav');function closeMenu(){mobileNav.hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Open menu')}
menuToggle.addEventListener('click',()=>{if(mobileNav.hidden){mobileNav.hidden=false;menuToggle.setAttribute('aria-expanded','true');menuToggle.setAttribute('aria-label','Close menu')}else closeMenu()});mobileNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
for(const dialog of [productDialog,bagDialog]){const observer=new MutationObserver(()=>{document.body.style.overflow=document.querySelector('dialog[open]')?'hidden':''});observer.observe(dialog,{attributes:true,attributeFilter:['open']})}
