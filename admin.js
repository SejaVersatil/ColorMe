/* admin.js - simple admin UI using firebase compat APIs. Only works if user is admin in Firestore 'admins' collection */
function adminInit(){
  if(!window.firebaseAuth || !window.firebaseDB || !window.firebaseStorage) return;
  const auth = window.firebaseAuth;
  const db = window.firebaseDB;
  const storage = window.firebaseStorage;
  auth.onAuthStateChanged(async user => {
    if(!user) {
      window.location.href = 'login.html';
      return;
    }
    const adminDoc = await db.collection('admins').doc(user.uid).get();
    if(!adminDoc.exists){
      alert('Usuário não é administrador.');
      window.location.href = 'index.html';
      return;
    }
    loadProducts();
  });
  async function loadProducts(){
    const list = document.getElementById('product-list');
    list.innerHTML = '';
    const snapshot = await db.collection('products').get();
    snapshot.forEach(doc => {
      const p = { id: doc.id, ...doc.data() };
      const row = document.createElement('div');
      row.className = 'prod-row';
      row.innerHTML = '<img src="'+((p.images&&p.images[0])||'assets/placeholder_product.jpg')+'" style="width:60px;height:60px;object-fit:cover;border-radius:6px;"/>' +
        '<div style="flex:1"><strong>'+p.title+'</strong><div class="muted">R$ '+Number(p.salePrice||p.price).toFixed(2)+'</div></div>' +
        '<button class="btn" onclick="editProduct(\''+p.id+'\')">Editar</button>' +
        '<button class="btn" onclick="deleteProduct(\''+p.id+'\')">Remover</button>';
      list.appendChild(row);
    });
  }
  window.editProduct = async function(id){
    const doc = await db.collection('products').doc(id).get();
    const data = doc.data();
    document.getElementById('p-title').value = data.title;
    document.getElementById('p-desc').value = data.description;
    document.getElementById('p-price').value = data.price;
    document.getElementById('btn-save-product').dataset.editId = id;
  };
  window.deleteProduct = async function(id){
    if(!confirm('Remover produto?')) return;
    await db.collection('products').doc(id).delete();
    loadProducts();
  };
  document.getElementById('btn-save-product').onclick = async () => {
    const title = document.getElementById('p-title').value;
    const desc = document.getElementById('p-desc').value;
    const price = Number(document.getElementById('p-price').value || 0);
    const fileInput = document.getElementById('p-image');
    const editId = document.getElementById('btn-save-product').dataset.editId;
    const product = { title, description: desc, price, createdAt: new Date().toISOString() };
    if(fileInput.files && fileInput.files[0]){
      const file = fileInput.files[0];
      const storageRef = window.firebaseStorage.ref('products/' + Date.now() + '_' + file.name);
      await storageRef.put(file);
      const url = await storageRef.getDownloadURL();
      product.images = [url];
    }
    if(editId){
      await db.collection('products').doc(editId).set(product, { merge: true });
      delete document.getElementById('btn-save-product').dataset.editId;
    } else {
      await db.collection('products').add(product);
    }
    loadProducts();
    alert('Produto salvo.');
  };
}
window.addEventListener('DOMContentLoaded', adminInit);
