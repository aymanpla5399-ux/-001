// Basic product dataset (يمكنك تعديلها أو جلبها من API لاحقًا)
const PRODUCTS = [
  {id:1, title:'خدمة تصميم موقع احترافي', price:1200, image:'assets/service-site.jpg', desc:'موقع متجاوب + لوحة تحكم + 30 يوم دعم.'},
  {id:2, title:'حزمة لوجو وهوية', price:400, image:'assets/service-logo.jpg', desc:'3 مفاهيم + ملفات للويب والطباعة.'},
  {id:3, title:'قالب متجر إلكتروني', price:800, image:'assets/template-shop.jpg', desc:'قالب جاهز وسهل التخصيص.'}
];

// Utility
function q(sel){return document.querySelector(sel)}
function qa(sel){return document.querySelectorAll(sel)}

// Populate homepage preview
function renderPreview(){
  const grid = q('#products-grid'); if(!grid) return;
  grid.innerHTML = PRODUCTS.slice(0,3).map(p=>`
    <div class="product-card">
      <img src="${p.image}" alt="${p.title}">
      <h4>${p.title}</h4>
      <div class="price">${p.price} د.م</div>
      <div style="margin-top:12px">
        <button class="btn" onclick="openProduct(${p.id})">عرض</button>
        <button class="btn ghost" onclick="addToCart(${p.id},1)">أضف للسلة</button>
      </div>
    </div>
  `).join('');
}

// Populate shop
function renderShop(){
  const grid = q('#shop-grid'); if(!grid) return;
  grid.innerHTML = PRODUCTS.map(p=>`
    <div class="product-card">
      <img src="${p.image}" alt="${p.title}">
      <h4>${p.title}</h4>
      <div class="price">${p.price} د.م</div>
      <div style="margin-top:12px">
        <a class="btn" href="product.html?id=${p.id}">عرض</a>
        <button class="btn ghost" onclick="addToCart(${p.id},1)">أضف للسلة</button>
      </div>
    </div>
  `).join('');
}

// Product page
function loadProductPage(){
  const elTitle = q('#product-title');
  if(!elTitle) return;
  const params = new URLSearchParams(location.search);
  const id = Number(params.get('id')) || 1;
  const p = PRODUCTS.find(x=>x.id===id) || PRODUCTS[0];
  q('#product-image').src = p.image;
  q('#product-title').innerText = p.title;
  q('#product-desc').innerText = p.desc;
  q('#product-price').innerText = p.price + ' د.م';
  q('#add-to-cart').addEventListener('click', ()=>{
    const qty = Number(q('#qty').value) || 1;
    addToCart(p.id, qty);
    alert('تم إضافة المنتج للسلة');
  });
}

// Cart logic (localStorage)
function getCart(){
  return JSON.parse(localStorage.getItem('aym1_cart')||'[]');
}
function saveCart(c){localStorage.setItem('aym1_cart', JSON.stringify(c)); updateCartCount();}
function addToCart(id, qty){
  const cart = getCart();
  const item = cart.find(i=>i.id===id);
  if(item) item.qty += qty; else cart.push({id, qty});
  saveCart(cart);
}
function updateCartCount(){
  const c = getCart().reduce((s,i)=>s+i.qty,0);
  const el = q('#cart-count'); if(el) el.innerText=c;
  const el2 = q('#cart-count-2'); if(el2) el2.innerText=c;
}
function renderCart(modalId='#cart-modal', itemsContainer='#cart-items', totalEl='#cart-total'){
  const cart = getCart();
  const container = q(itemsContainer); if(!container) return;
  if(cart.length===0){ container.innerHTML='<p>السلة فارغة</p>'; q(totalEl).innerText='0'; return; }
  container.innerHTML = cart.map(ci=>{
    const p = PRODUCTS.find(x=>x.id===ci.id) || {title:'منتج', price:0, image:'assets/product-placeholder.png'};
    return `
      <div class="cart-item">
        <img src="${p.image}">
        <div style="flex:1">
          <div style="font-weight:700">${p.title}</div>
          <div>${p.price} د.م × ${ci.qty}</div>
        </div>
        <div style="text-align:left">
          <button onclick="changeQty(${ci.id},${ci.qty-1})">-</button>
          <button onclick="changeQty(${ci.id},${ci.qty+1})">+</button>
        </div>
      </div>
    `;
  }).join('');
  const total = cart.reduce((s,i)=>s + ( (PRODUCTS.find(p=>p.id===i.id)?.price||0) * i.qty),0);
  q(totalEl).innerText = total;
}
function changeQty(id, qty){
  if(qty<1) return removeFromCart(id);
  const cart = getCart();
  const it = cart.find(i=>i.id===id); if(!it) return;
  it.qty = qty; saveCart(cart); renderCart();
}
function removeFromCart(id){
  let cart = getCart(); cart = cart.filter(i=>i.id!==id); saveCart(cart); renderCart();
}

// Open product quick (homepage)
function openProduct(id){ location.href = 'product.html?id='+id; }

// Modal controls
function setupModals(){
  const cm = q('#cart-modal'); const btn = q('#cart-btn'); const close = q('#close-cart');
  if(btn){ btn.addEventListener('click', ()=>{ renderCart(); cm.classList.add('show'); }); }
  if(close){ close.addEventListener('click', ()=>{ cm.classList.remove('show'); }); }

  const cm2 = q('#cart-modal-2'); const btn2 = q('#cart-btn-2'); const close2 = q('#close-cart-2');
  if(btn2){ btn2.addEventListener('click', ()=>{ renderCart('#cart-modal-2','#cart-items-2','#cart-total-2'); cm2.classList.add('show'); }); }
  if(close2){ close2.addEventListener('click', ()=>{ cm2.classList.remove('show'); }); }

  const checkout = q('#checkout-btn'); if(checkout) checkout.addEventListener('click', ()=>{ alert('عملية شراء تجريبية — إرسال تفاصيل الطلب عبر الإيميل (تجريبي)'); localStorage.removeItem('aym1_cart'); updateCartCount(); renderCart(); cm.classList.remove('show'); });
  const checkout2 = q('#checkout-btn-2'); if(checkout2) checkout2.addEventListener('click', ()=>{ alert('عملية شراء تجريبية — إرسال تفاصيل الطلب عبر الإيميل (تجريبي)'); localStorage.removeItem('aym1_cart'); updateCartCount(); renderCart('#cart-modal-2','#cart-items-2','#cart-total-2'); cm2.classList.remove('show'); });
}

// Init
document.addEventListener('DOMContentLoaded', ()=>{
  renderPreview(); renderShop(); loadProductPage(); updateCartCount(); setupModals();
  // set year in all footers
  q('#year') && (q('#year').innerText = new Date().getFullYear());
  q('#year-shop') && (q('#year-shop').innerText = new Date().getFullYear());
  q('#year-prod') && (q('#year-prod').innerText = new Date().getFullYear());
});

// Expose to global for inline handlers
window.addToCart = addToCart; window.openProduct = openProduct; window.renderCart = renderCart; window.changeQty = changeQty;
