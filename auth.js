/* auth.js - simple auth flows using firebase compat SDK */
function authInit(){
  if(!window.firebaseAuth || !window.firebaseDB) return console.warn('Firebase não inicializado');
  const auth = window.firebaseAuth;
  const db = window.firebaseDB;
  const emailEl = document.getElementById('email');
  const passEl = document.getElementById('password');
  const msg = document.getElementById('auth-message');
  const btnRegister = document.getElementById('btn-register');
  const btnLogin = document.getElementById('btn-login');
  const btnGoogle = document.getElementById('btn-google');
  if(btnRegister) btnRegister.onclick = async () => {
    try{
      const userCred = await auth.createUserWithEmailAndPassword(emailEl.value, passEl.value);
      msg.innerText = 'Conta criada. Faça login.';
    }catch(e){ msg.innerText = 'Erro: ' + e.message }
  };
  if(btnLogin) btnLogin.onclick = async () => {
    try{
      const userCred = await auth.signInWithEmailAndPassword(emailEl.value, passEl.value);
      msg.innerText = 'Logado: ' + userCred.user.email;
      window.location.href = 'index.html';
    }catch(e){ msg.innerText = 'Erro: ' + e.message }
  };
  if(btnGoogle) btnGoogle.onclick = async () => {
    try{
      const provider = new firebase.auth.GoogleAuthProvider();
      const res = await auth.signInWithPopup(provider);
      msg.innerText = 'Logado com Google: ' + res.user.email;
      window.location.href = 'index.html';
    }catch(e){ msg.innerText = 'Erro: ' + e.message }
  };
}
window.addEventListener('DOMContentLoaded', authInit);
