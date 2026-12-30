// Демо-бекенд: ті самі колекції, що й у Firestore, але в localStorage цього браузера.
const KEY = 'chamonix-demo-model-v1';
const clone = x => JSON.parse(JSON.stringify(x));

export async function createBackend({ onData, onAuth, seedModel }) {
  let M = null;
  try { M = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!M) M = seedModel();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} };
  let t = null;
  const emit = () => { clearTimeout(t); t = setTimeout(() => onData(clone(M)), 0); };
  setTimeout(() => { onAuth({ uid: 'demo', email: 'demo@example.com', demo: true }); emit(); }, 0);
  return {
    demo: true,
    async put(col, id, data) { M[col] = M[col] || {}; M[col][id] = clone(data); persist(); emit(); },
    async create(col, id, data) {
      M[col] = M[col] || {};
      if (M[col][id]) { const e = new Error('exists'); e.code = 'permission-denied'; throw e; }
      M[col][id] = clone(data); persist(); emit();
    },
    async del(col, id) { if (M[col]) delete M[col][id]; persist(); emit(); },
    async signInGoogle() {}, async sendLink() {}, async signOut() {},
    async changeEmail() {},
    reset() { M = seedModel(); persist(); emit(); }
  };
}
