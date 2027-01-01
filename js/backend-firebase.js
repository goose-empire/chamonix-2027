// Firebase-бекенд: вхід (Google або посилання в листі) і дані у Firestore в реальному часі.
const V = '10.12.2';
const G = `https://www.gstatic.com/firebasejs/${V}/`;

// iOS дає іконці на головному екрані окреме сховище і переносить туди з Safari лише cookies (з iOS 17.2).
// Тому в Safari на айфоні тримаємо вхід і код запрошення в короткому cookie, а іконка забирає їх при першому запуску і стирає.
const HAND = 'chamonix-hand', INV = 'chamonix-inv';
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ICON = IOS && navigator.standalone === true;
const setHand = (v, age) => { document.cookie = `${HAND}=${v}; Max-Age=${age}; Path=/; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`; };
const giveHand = u => {
  if (!IOS || ICON) return;
  const j = u?.toJSON(), i = localStorage.getItem(INV);
  if (!j && !i) return setHand('', 0);
  const user = j && { uid: j.uid, email: j.email, emailVerified: j.emailVerified, isAnonymous: j.isAnonymous,
    providerData: j.providerData.map(p => ({ ...p, photoURL: null })), stsTokenManager: { refreshToken: j.stsTokenManager.refreshToken } };
  setHand(encodeURIComponent(JSON.stringify({ i, user })), 3600);
};
const takeHand = apiKey => {
  if (!ICON) return;
  const c = document.cookie.split('; ').find(x => x.startsWith(HAND + '='));
  if (!c) return;
  setHand('', 0);
  try {
    const { i, user } = JSON.parse(decodeURIComponent(c.slice(HAND.length + 1)));
    if (i && !localStorage.getItem(INV)) localStorage.setItem(INV, i);
    // Звідси Firebase 10.12.2 сам бере вхід при старті, якщо в іконці ще ніхто не входив.
    if (user) { localStorage.setItem(`firebase:authUser:${apiKey}:[DEFAULT]`, JSON.stringify(user)); localStorage.setItem('chamonix-in', '1'); }
  } catch (e) {}
};
// Посилання з листа, скопійоване з пошти: Gmail інколи загортає його в google.com/url?q=…
const unwrap = t => { try { const u = new URL(t.trim()); return /(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.searchParams.get('q') || u.href; } catch (e) { return ''; } };

export async function createBackend({ config, onData, onAuth, onError, onLink }) {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(G + 'firebase-app.js'), import(G + 'firebase-auth.js'), import(G + 'firebase-firestore.js')
  ]);
  takeHand(config.apiKey);
  const app = initializeApp(config);
  // На телефонах getAuth перед стартом чекає сторінку Google для вікна входу, інколи до хвилини.
  // Тому, якщо людина вже входила, стартуємо без неї.
  const IN = 'chamonix-in';
  const known = !!localStorage.getItem(IN);
  const auth = known
    ? A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence, A.browserSessionPersistence] })
    : A.getAuth(app);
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
    // Без звʼязку порожній кеш видає себе за дані: свій профіль уже є, тож чекаємо справжній список.
    if (name === 'members' && s.empty && s.metadata.fromCache && M.members[user?.uid]) return;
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

  // Завершення входу за посиланням з листа. На іншому телефоні імейл невідомий: апка питає його на своєму екрані,
  // а посилання лишається чинним, поки вхід не вдасться (window.prompt у вбудованих браузерах не працює).
  let link = A.isSignInWithEmailLink(auth, location.href) ? location.href : '';
  const dropLink = () => {
    if (!link) return; link = '';
    const u = new URL(location.href);
    ['apiKey', 'oobCode', 'mode', 'lang', 'continueUrl', 'tenantId', 'app'].forEach(k => u.searchParams.delete(k));
    history.replaceState(history.state, '', u.pathname + (u.search || '') + u.hash);
  };
  if (link) {
    const email = localStorage.getItem('chamonix-mail');
    if (email) {
      try { await A.signInWithEmailLink(auth, email, link); localStorage.removeItem('chamonix-mail'); dropLink(); }
      catch (e) { if (e.code === 'auth/invalid-email') onLink?.(); else { dropLink(); onError?.(e); } }
    } else onLink?.();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) giveHand(auth.currentUser); });

  let memberUnsub = null;
  A.onAuthStateChanged(auth, async u => {
    unsubAll(); memberUnsub?.(); memberUnsub = null;
    COLS.forEach(c => { M[c] = {}; }); M._ready = false;
    user = u; giveHand(u);
    if (u) localStorage.setItem(IN, '1');
    else {
      localStorage.removeItem(IN);
      // Вхід більше не чинний: починаємо заново, щоб вікно Google було готове до натискання.
      if (known && !link) { location.reload(); return; }
    }
    if (!u) { isAdmin = false; onAuth(null); return; }
    const adm = await checkAdmin(u);
    if (user !== u) return;
    isAdmin = adm;
    // База порожня, лише якщо це підтвердив сервер. Тільки тоді апка заповнює її стартовим контентом.
    M._empty = false;
    if (isAdmin) F.getDocFromServer(F.doc(db, 'trip', 'main')).then(d => { if (user === u && !d.exists()) { M._empty = true; emit(); } }, () => {});
    dropLink();
    onAuth({ uid: u.uid, email: u.email, admin: isAdmin });
    // Аватарки можуть бачити всі, хто увійшов: для вибору тваринки в реєстрації.
    waiting.add('me'); watchCol('avatars');
    if (isAdmin) attachAll(); else { watchDoc('private', u.uid); watchDoc('seen', u.uid); }
    memberUnsub = F.onSnapshot(F.doc(db, 'members', u.uid), { includeMetadataChanges: true }, d => {
      if (d.exists()) {
        M.members = { ...M.members, [u.uid]: d.data() };
        // Новий учасник: решту даних сервер віддасть лише після того, як збереже профіль.
        if (!d.metadata.hasPendingWrites) attachAll();
      } else {
        // Порожньо лише в памʼяті телефона: чекаємо відповіді сервера, інакше апка запропонує реєстрацію вдруге.
        if (d.metadata.fromCache) return;
        if (!attached) M.members = {};
      }
      got('me');
    }, err('me'));
  });

  return {
    demo: false,
    put: (col, id, data) => F.setDoc(F.doc(db, col, String(id)), data),
    del: (col, id) => F.deleteDoc(F.doc(db, col, String(id))),
    async signInGoogle() {
      const p = new A.GoogleAuthProvider();
      // Без запасного signInWithRedirect: authDomain на іншому домені, і Safari 16.1+, Chrome 115+ та Firefox 109+ його ламають.
      try { await A.signInWithPopup(auth, p, A.browserPopupRedirectResolver); }
      catch (e) { if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) throw e; }
    },
    async sendLink(email) {
      const u = new URL(location.href); u.hash = '';
      const i = localStorage.getItem(INV);
      if (i) u.searchParams.set('i', i); // щоб запрошення не загубилось, якщо лист відкриють на іншому телефоні
      if (ICON) u.searchParams.set('app', '1'); // лист відкриється в Safari, а вхід потрібен в іконці
      await A.sendSignInLinkToEmail(auth, email, { url: u.toString(), handleCodeInApp: true });
      localStorage.setItem('chamonix-mail', email);
    },
    async signInPasted(email, text) {
      const l = text === undefined ? link : unwrap(text);
      if (!l || !A.isSignInWithEmailLink(auth, l)) throw Object.assign(new Error(), { code: 'auth/bad-link' });
      await A.signInWithEmailLink(auth, email, l);
      localStorage.removeItem('chamonix-mail'); dropLink();
    },
    signOut: () => { localStorage.removeItem(ADM); return A.signOut(auth); },
    changeEmail: email => A.verifyBeforeUpdateEmail(auth.currentUser, email)
  };
}
