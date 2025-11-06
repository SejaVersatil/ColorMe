/* firebase.js - initializes Firebase app using config.js (copy config.example.js => config.js) */
if(typeof window.firebaseConfig === 'undefined'){
  console.warn('Crie config.js a partir de config.example.js com as credenciais do Firebase');
}
document.write('<script src="https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js"></' + 'script>');
document.write('<script src="https://www.gstatic.com/firebasejs/9.22.1/firebase-auth-compat.js"></' + 'script>');
document.write('<script src="https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore-compat.js"></' + 'script>');
document.write('<script src="https://www.gstatic.com/firebasejs/9.22.1/firebase-storage-compat.js"></' + 'script>');
document.write('<script>var app = firebase.initializeApp(window.firebaseConfig); window.firebaseApp = app; window.firebaseAuth = firebase.auth(); window.firebaseDB = firebase.firestore(); window.firebaseStorage = firebase.storage();</' + 'script>');
