// Firebase-бекенд: вхід (Google або посилання в листі) і дані у Firestore в реальному часі.
const V = '10.12.2';
const G = `https://www.gstatic.com/firebasejs/${V}/`;

export async function createBackend({ config, onData, onAuth, onError }) {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(G + 'firebase-app.js'), import(G + 'firebase-auth.js'), import(G + 'firebase-firestore.js')
  ]);
  const app = initializeApp(config);
  const auth = A.getAuth(app);
  auth.languageCode = 'uk';
  let db;
  try {
    db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  } catch (e) { db = F.getFirestore(app); }

  const COLS = ['trip', 'days', 'resorts', 'members', 'private', 'bookings', 'votes', 'seen', 'avatars'];
  const M = { _ready: false };
  COLS.forEach(c => { M[c] = {}; });
  let subs = [], timer = null, user = null, isAdmin = false, attached = false, waiting = new Set();
  // Дані готові, коли прийшов перший знімок кожної підписки: інакше апка прийняла б порожнє за справжнє.
  const got = k => { waiting.delete(k); M._ready = !waiting.size; emit(); };
  const emit = () => { clearTimeout(timer); timer = setTimeout(() => onData(JSON.parse(JSON.stringify(M))), 40); };
  const unsubAll = () => { subs.forEach(u => u()); subs = []; attached = false; waiting = new Set(); };
  const err = k => e => { got(k); if (e && e.code !== 'permission-denied') onError?.(e); };
  const watchCol = name => { waiting.add(name); subs.push(F.onSnapshot(F.collection(db, name), s => {
    M[name] = {}; s.forEach(d => { M[name][d.id] = d.data(); }); got(name);
  }, err(name))); };
  const watchDoc = (name, id) => { waiting.add(name); subs.push(F.onSnapshot(F.doc(db, name, id), d => {
    M[name] = { ...M[name] }; if (d.exists()) M[name][id] = d.data(); else delete M[name][id]; got(name);
  }, err(name))); };

  // Чи це адмін, вирішують правила: документ admin/check читає лише він. Імейла адміна в коді немає.
  // Відповідь памʼятаємо до виходу, щоб апка швидко стартувала без інтернету.
  const ADM = 'chamonix-adm';
  const checkAdmin = async u => {
    const c = localStorage.getItem(ADM);
    if (c === u.uid + ':1') return true;
    if (c === u.uid + ':0') return false;
    try { await F.getDocFromServer(F.doc(db, 'admin', 'check')); localStorage.setItem(ADM, u.uid + ':1'); return true; }
    catch (e) { if (e.code === 'permission-denied') localStorage.setItem(ADM, u.uid + ':0'); return false; }
  };

  // Повна підписка: коли людина вже учасник (або адмін).
  const attachAll = () => {
    if (attached) return; attached = true;
    ['trip', 'days', 'resorts', 'members', 'bookings', 'votes'].forEach(watchCol);
    if (isAdmin) { watchCol('private'); watchCol('seen'); }
  };

  // Завершення входу за посиланням з листа.
  if (A.isSignInWithEmailLink(auth, location.href)) {
    let email = localStorage.getItem('chamonix-mail');
    if (!email) email = window.prompt('Підтверди свій імейл') || '';
    try { await A.signInWithEmailLink(auth, email, location.href); }
    catch (e) { onError?.(e); }
    localStorage.removeItem('chamonix-mail');
    const u = new URL(location.href);
    ['apiKey', 'oobCode', 'mode', 'lang', 'continueUrl', 'tenantId'].forEach(k => u.searchParams.delete(k));
    history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
  }
  try { await A.getRedirectResult(auth); } catch (e) { onError?.(e); }

  let memberUnsub = null;
  A.onAuthStateChanged(auth, async u => {
    unsubAll(); memberUnsub?.(); memberUnsub = null;
    COLS.forEach(c => { M[c] = {}; }); M._ready = false;
    user = u;
    if (!u) { isAdmin = false; onAuth(null); return; }
    const adm = await checkAdmin(u);
    if (user !== u) return;
    isAdmin = adm;
    // База порожня, лише якщо це підтвердив сервер. Тільки тоді апка заповнює її стартовим контентом.
    M._empty = false;
    if (isAdmin) F.getDocFromServer(F.doc(db, 'trip', 'main')).then(d => { if (user === u && !d.exists()) { M._empty = true; emit(); } }, () => {});
    onAuth({ uid: u.uid, email: u.email, admin: isAdmin });
    // Аватарки можуть бачити всі, хто увійшов: для вибору тваринки в реєстрації.
    waiting.add('me'); watchCol('avatars');
    if (isAdmin) attachAll(); else { watchDoc('private', u.uid); watchDoc('seen', u.uid); }
    memberUnsub = F.onSnapshot(F.doc(db, 'members', u.uid), { includeMetadataChanges: true }, d => {
      if (d.exists()) {
        M.members = { ...M.members, [u.uid]: d.data() };
        // Новий учасник: решту даних сервер віддасть лише після того, як збереже профіль.
        if (!d.metadata.hasPendingWrites) attachAll();
      } else if (!attached) M.members = {};
      got('me');
    }, err('me'));
  });

  return {
    demo: false,
    put: (col, id, data) => F.setDoc(F.doc(db, col, String(id)), data),
    del: (col, id) => F.deleteDoc(F.doc(db, col, String(id))),
    async signInGoogle() {
      const p = new A.GoogleAuthProvider();
      try { await A.signInWithPopup(auth, p); }
      catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) await A.signInWithRedirect(auth, p);
        else if (e.code !== 'auth/popup-closed-by-user') throw e;
      }
    },
    async sendLink(email) {
      const u = new URL(location.href); u.hash = '';
      await A.sendSignInLinkToEmail(auth, email, { url: u.toString(), handleCodeInApp: true });
      localStorage.setItem('chamonix-mail', email);
    },
    signOut: () => { localStorage.removeItem(ADM); return A.signOut(auth); },
    changeEmail: email => A.verifyBeforeUpdateEmail(auth.currentUser, email)
  };
}
