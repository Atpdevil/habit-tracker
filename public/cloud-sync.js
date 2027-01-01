let unsubscribeSnapshot = null;

async function bootstrapCloudSync() {
  try {
    const res = await fetch('/api/firebase-config', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = await res.json();
    if (!payload || !payload.configured || !payload.firebaseConfig) {
      window.HabitCloudSync = { isReady: false, configMissing: true };
      window.dispatchEvent(new CustomEvent('habit-cloud-ready'));
      return;
    }

    const [
      { initializeApp },
      {
        getAuth,
        onAuthStateChanged,
        signInWithPopup,
        signInWithRedirect,
        getRedirectResult,
        GoogleAuthProvider,
        signInWithEmailAndPassword,
        createUserWithEmailAndPassword,
        sendPasswordResetEmail,
        signOut
      },
      { initializeFirestore, doc, getDoc, setDoc, onSnapshot }
    ] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js')
    ]);

    const app = initializeApp(payload.firebaseConfig);
    const auth = getAuth(app);
    const db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
    const googleProvider = new GoogleAuthProvider();

    function userJournalRef(uid) {
      return doc(db, 'users', uid, 'journal', 'main');
    }

    function stopRealtimeSync() {
      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }
    }

    window.HabitCloudSync = {
      isReady: true,
      configMissing: false,

      observeAuth(callback) {
        getRedirectResult(auth).catch((err) => {
          console.warn('Redirect sign-in note:', err?.message || err);
        });
        return onAuthStateChanged(auth, (user) => {
          if (!user) stopRealtimeSync();
          callback(user);
        });
      },

      async signInWithGoogle() {
        try {
          const result = await signInWithPopup(auth, googleProvider);
          return result.user;
        } catch (err) {
          if (
            err?.code === 'auth/popup-blocked' ||
            err?.code === 'auth/operation-not-supported-in-this-environment'
          ) {
            await signInWithRedirect(auth, googleProvider);
            return null;
          }
          throw err;
        }
      },

      async signInWithEmail(email, password) {
        const result = await signInWithEmailAndPassword(auth, email, password);
        return result.user;
      },

      async signUpWithEmail(email, password) {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        return result.user;
      },

      async resetPassword(email) {
        await sendPasswordResetEmail(auth, email);
      },

      async signOutUser() {
        stopRealtimeSync();
        await signOut(auth);
      },

      async loadUserJournal(uid) {
        const snap = await getDoc(userJournalRef(uid));
        return snap.exists() ? snap.data() : null;
      },

      async saveUserJournal(uid, data) {
        const cleanPayload = JSON.parse(JSON.stringify(data));
        await setDoc(userJournalRef(uid), cleanPayload);
      },

      subscribeUserJournal(uid, onRemoteUpdate, onError) {
        stopRealtimeSync();
        unsubscribeSnapshot = onSnapshot(
          userJournalRef(uid),
          (snap) => {
            if (!snap.exists()) return;
            if (snap.metadata.hasPendingWrites) return;
            onRemoteUpdate(snap.data());
          },
          (err) => {
            if (onError) onError(err);
          }
        );
        return unsubscribeSnapshot;
      }
    };
  } catch (err) {
    console.warn('Cloud sync unavailable:', err?.message || err);
    window.HabitCloudSync = { isReady: false, configMissing: false };
  }

  window.dispatchEvent(new CustomEvent('habit-cloud-ready'));
}

bootstrapCloudSync();
