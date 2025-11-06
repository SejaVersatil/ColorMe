/* script.js - site logic (uses firebase compat objects created by firebase.js) */
const WHATSAPP_NUMBER = '5571991801276'; // sem +
function formatCurrency(v){ return 'R$ ' + Number(v).toFixed(2); }
async function fetchAndRenderProducts(){
  if(!window.firebaseDB) return;
  const gridEls = document.querySelectorAll('#product-grid');
  const snapshot = await window.firebaseDB.collection('products').get();
  const products = snapshot.docs.map(d=>({ id: d.id, ...d.data() }));
  gridEls.forEach(grid => {
    grid.innerHTML = '';
    products.forEach(p=>{
      const div = document.createElement('div');
      div.className = 'card';
      div.innerHTML = '<img src="'+((p.images&&p.images[0])||"assets/placeholder_product.jpg")+'" alt="'+p.title+'"/>' +
        '<h3>'+p.title+'</h3>' +
        '<p class="muted">'+(p.category||'')+' • '+(p.pages||'')+' páginas</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<div class="price">'+formatCurrency(p.salePrice||p.price)+'</div>' +
          '<button class="btn" onclick="addToCart(\''+p.id+'\')">Adicionar</button>' +
          '<a class="btn" href="produto.html?id='+p.id+'">Ver</a>' +
        '</div>';
      grid.appendChild(div);
    });
  });
}
function loadCart(){ return JSON.parse(localStorage.getItem('colorme_cart')||'[]'); }
function saveCart(c){ localStorage.setItem('colorme_cart', JSON.stringify(c)); updateCartCount(); }
function updateCartCount(){ const count = loadCart().reduce((s,i)=>s+i.qty,0); const el = document.getElementById('cart-link'); if(el) el.textContent = 'Carrinho ('+count+')'; }
function addToCart(id){
  window.firebaseDB.collection('products').doc(id).get().then(doc=>{
    if(!doc.exists) return alert('Produto não encontrado');
    const p = { id: doc.id, ...doc.data() };
    const cart = loadCart();
    const found = cart.find(i=>i.product.id===p.id);
    if(found) found.qty += 1; else cart.push({ product: p, qty: 1 });
    saveCart(cart);
    alert('Adicionado ao carrinho');
  });
}
function openWhatsAppWithCart(){
  const cart = loadCart();
  if(cart.length===0) return alert('Carrinho vazio');
  let lines = ['Olá! Gostaria de fazer o pedido:',''];
  cart.forEach(i=> lines.push('- '+i.product.title+' x'+i.qty+' — '+formatCurrency(i.product.salePrice||i.product.price)));
  const total = cart.reduce((s,i)=>s + ((i.product.salePrice||i.product.price)*i.qty), 0);
  lines.push('','Total: ' + formatCurrency(total));
  const url = 'https://api.whatsapp.com/send?phone=' + WHATSAPP_NUMBER + '&text=' + encodeURIComponent(lines.join('\n'));
  window.firebaseDB.collection('orders').add({
    createdAt: new Date().toISOString(),
    items: cart.map(i=>({ pid: i.product.id, title: i.product.title, qty: i.qty, price: i.product.salePrice||i.product.price })),
    subtotal: total,
    total: total,
    status: 'pending'
  }).then(ref => {
    saveCart([]);
    window.open(url, '_blank');
    alert('Pedido salvo no sistema. ID: ' + ref.id);
  }).catch(err => {
    console.error(err);
    window.open(url, '_blank');
  });
}
window.addEventListener('DOMContentLoaded', ()=>{
  document.getElementById('year').textContent = new Date().getFullYear();
  updateCartCount();
  fetchAndRenderProducts();
  window.addToCart = addToCart;
  window.openWhatsAppWithCart = openWhatsAppWithCart;
});
