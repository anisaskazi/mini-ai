// ----------- Data -----------
const PRODUCTS = [
  {id:'mug01', name:'Speckled Stoneware Mug', category:'Mugs', price:799, rating:4.7, img:'https://images.unsplash.com/photo-1582457278215-2a6d1a54b1fb?q=80&w=1200&auto=format&fit=crop', desc:'12oz mug with satin speckled glaze and thumb-rest handle.'},
  {id:'mug02', name:'Terracotta Tumbler', category:'Mugs', price:699, rating:4.5, img:'https://images.unsplash.com/photo-1570805295191-0a2eea5d1280?q=80&w=1200&auto=format&fit=crop', desc:'Unglazed exterior, clear-lined interior for easy cleaning.'},
  {id:'bowl01', name:'Ramen Bowl — Shino', category:'Bowls', price:1499, rating:4.8, img:'https://images.unsplash.com/photo-1556761223-4c4282c73f77?q=80&w=1200&auto=format&fit=crop', desc:'Wide 8" bowl with foot ring and shino glaze.'},
  {id:'bowl02', name:'Breakfast Bowl — Speckle', category:'Bowls', price:999, rating:4.6, img:'https://images.unsplash.com/photo-1525134479668-1bee5c7c6845?q=80&w=1200&auto=format&fit=crop', desc:'Perfect for oats, fruit, or soups.'},
  {id:'vase01', name:'Bud Vase — Cloud', category:'Vases', price:1299, rating:4.4, img:'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?q=80&w=1200&auto=format&fit=crop', desc:'Narrow-neck bud vase with soft cloud-white glaze.'},
  {id:'vase02', name:'Tall Vase — Charcoal', category:'Vases', price:1899, rating:4.9, img:'https://images.unsplash.com/photo-1582582429416-1a9b7351826d?q=80&w=1200&auto=format&fit=crop', desc:'Statement vase with matte charcoal finish.'},
  {id:'plate01', name:'Dinner Plate — Linen', category:'Plates', price:1099, rating:4.5, img:'https://images.unsplash.com/photo-1526318472351-c75fcf070305?q=80&w=1200&auto=format&fit=crop', desc:'10.5" plate with subtle rim; stackable.'},
  {id:'plate02', name:'Dessert Plate — Sand', category:'Plates', price:799, rating:4.2, img:'https://images.unsplash.com/photo-1607958996333-41aef7b3d86f?q=80&w=1200&auto=format&fit=crop', desc:'7.5" plate ideal for sweets and snacks.'},
  {id:'mug03', name:'Pour-Over Mug Set', category:'Mugs', price:1999, rating:4.9, img:'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=1200&auto=format&fit=crop', desc:'Includes cone dripper and 14oz mug.'},
  {id:'bowl03', name:'Serving Bowl — Seafoam', category:'Bowls', price:1699, rating:4.7, img:'https://images.unsplash.com/photo-1542996966-2e31c00bae8b?q=80&w=1200&auto=format&fit=crop', desc:'Large serving bowl for salads or pasta.'}
];

// ----------- State -----------
const state = { filter:'All', sort:'featured', q:'', cart: loadCart() };

function loadCart(){ try{ return JSON.parse(localStorage.getItem('ck_cart')||'[]'); }catch{ return [] } }
function saveCart(){ localStorage.setItem('ck_cart', JSON.stringify(state.cart)); updateCartBadge(); }

// ----------- Utils -----------
const rupee = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', maximumFractionDigits:0});
const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);

// ----------- Render Products -----------
function render(){
  const grid = $('#grid');
  let items = PRODUCTS.slice();

  if(state.filter !== 'All') items = items.filter(p => p.category === state.filter);
  if(state.q.trim()){
    const q = state.q.trim().toLowerCase();
    items = items.filter(p => `${p.name} ${p.desc} ${p.category}`.toLowerCase().includes(q));
  }

  switch(state.sort){
    case 'price-asc': items.sort((a,b)=>a.price-b.price); break;
    case 'price-desc': items.sort((a,b)=>b.price-a.price); break;
    case 'rating-desc': items.sort((a,b)=>b.rating-a.rating); break;
    default: items.sort((a,b)=> (b.rating-a.rating) || Math.abs(1400-b.price)-Math.abs(1400-a.price));
  }

  grid.innerHTML = items.map(card).join('');
  $$('.add').forEach(btn=>btn.addEventListener('click', addToCart));
}

function card(p){
  return `
  <article class="product shadow" aria-label="${escapeHtml(p.name)}">
    <div class="imgwrap">
      <img src="${p.img}" alt="${escapeHtml(p.name)}" loading="lazy" />
    </div>
    <div class="body">
      <div class="title">${escapeHtml(p.name)}</div>
      <div class="meta">
        <span class="muted">${escapeHtml(p.category)}</span>
        <span aria-label="rating">⭐ ${p.rating.toFixed(1)}</span>
      </div>
      <div class="meta" style="margin-top:.35rem">
        <span class="price">${rupee.format(p.price)}</span>
        <button class="btn add" data-id="${p.id}">Add to cart</button>
      </div>
    </div>
  </article>`;
}

// ----------- Cart -----------
function addToCart(e){
  const id = e.currentTarget.dataset.id;
  const item = state.cart.find(i=>i.id===id);
  if(item) item.qty += 1; else state.cart.push({id, qty:1});
  saveCart();
  openCart();
  renderCart();
}

function getCartRows(){
  return state.cart.map(ci => {
    const p = PRODUCTS.find(p=>p.id===ci.id);
    return { ...ci, name:p?.name||'Unknown', img:p?.img, price:p?.price||0 };
  });
}

function updateCartBadge(){
  const count = state.cart.reduce((n,i)=>n+i.qty,0);
  $('#cart-count').textContent = count;
}

function renderCart(){
  const items = getCartRows();
  const wrap = $('#cart-items');
  if(!items.length){
    wrap.innerHTML = `<p class="muted">Your cart is empty.</p>`;
    $('#cart-total').textContent = rupee.format(0);
    return;
  }
  wrap.innerHTML = items.map(ci=>`
    <div class="cart-item">
      <img src="${ci.img}" alt="${escapeHtml(ci.name)}" />
      <div>
        <div style="font-weight:600">${escapeHtml(ci.name)}</div>
        <div class="muted">${rupee.format(ci.price)}</div>
        <div class="qty" style="margin-top:.35rem">
          <button aria-label="Decrease" data-id="${ci.id}" data-act="dec">−</button>
          <span>${ci.qty}</span>
          <button aria-label="Increase" data-id="${ci.id}" data-act="inc">+</button>
          <button class="btn ghost" style="margin-left:.5rem" data-id="${ci.id}" data-act="rm">Remove</button>
        </div>
      </div>
      <div style="font-weight:700; align-self:center">${rupee.format(ci.qty*ci.price)}</div>
    </div>
  `).join('');

  const total = items.reduce((sum,i)=>sum + i.qty*i.price, 0);
  $('#cart-total').textContent = rupee.format(total);

  wrap.querySelectorAll('button').forEach(b=>{
    b.addEventListener('click', (e)=>{
      const {id, act} = e.currentTarget.dataset;
      const item = state.cart.find(i=>i.id===id);
      if(!item) return;
      if(act==='inc') item.qty += 1;
      if(act==='dec') item.qty = Math.max(1, item.qty-1);
      if(act==='rm') state.cart = state.cart.filter(i=>i.id!==id);
      saveCart(); renderCart();
    });
  });
}

// ----------- Drawer controls -----------
const drawer = $('#drawer');
const openCartBtn = $('#open-cart');
const closeCartBtn = $('#close-cart-btn');
const closeCartScrim = $('#close-cart');
openCartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
closeCartScrim.addEventListener('click', closeCart);

function openCart(){ drawer.dataset.open = 'true'; drawer.setAttribute('aria-hidden','false'); }
function closeCart(){ drawer.dataset.open = 'false'; drawer.setAttribute('aria-hidden','true'); }

// ----------- Search / Filters / Sort -----------
$('#q').addEventListener('input', (e)=>{ state.q = e.target.value; render(); });
$('#clear-q').addEventListener('click', ()=>{ state.q=''; $('#q').value=''; render(); });
$$('#sort').forEach(sel=> sel.addEventListener('change', (e)=>{ state.sort = e.target.value; render(); }));
$$('.chip').forEach(ch=> ch.addEventListener('click', (e)=>{
  $$('.chip').forEach(c=>c.classList.remove('active'));
  e.currentTarget.classList.add('active');
  state.filter = e.currentTarget.dataset.filter; render();
}));

// ----------- Newsletter (demo only) -----------
$('#newsletter-form').addEventListener('submit', (e)=>{
  e.preventDefault();
  const email = $('#email').value.trim();
  const msg = $('#news-msg');
  if(!email){ msg.textContent = 'Please enter an email.'; return; }
  msg.textContent = "Thanks! We'll be in touch.";
  $('#email').value = '';
});

// ----------- Helpers -----------
function escapeHtml(str){ return String(str).replace(/[&<>\"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s])); }

// ----------- Boot -----------
document.addEventListener('DOMContentLoaded', ()=>{
  $('#year').textContent = new Date().getFullYear();
  updateCartBadge();
  render();
  renderCart();
  // Fake checkout
  $('#checkout').addEventListener('click', ()=>{
    alert('This is a demo checkout. Integrate your payment provider here.');
  });
});
