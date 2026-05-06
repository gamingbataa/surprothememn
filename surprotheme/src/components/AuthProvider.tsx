import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, collection, onSnapshot, setDoc, query, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore, UserProfile } from '../store/useStore';
import { mockTemplates } from '../data/templates';

export function AuthProvider({ children }: { children: any }) {
  const { setUser, setAuthLoading, setTemplates } = useStore();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const userDoc = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userDoc);
          let data: UserProfile;
          if (snap.exists()) {
            data = snap.data() as UserProfile;
          } else {
            // Fallback profile if Firestore doc creation is slightly delayed
            data = {
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || 'User',
              role: 'user',
              createdAt: new Date().toISOString()
            };
          }
          
          if (firebaseUser.email && firebaseUser.email.toLowerCase().trim() === 'gamingbataa123@gmail.com') {
            data.role = 'admin'; // Override locally for UI access
            // Try to fix it in Firestore if possible
            if (snap.exists() && snap.data().role !== 'admin') {
              setDoc(userDoc, { role: 'admin' }, { merge: true }).catch(console.error);
            }
          }
          setUser(firebaseUser, data);
        } else {
          setUser(null, null);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'users/profile');
      } finally {
        setAuthLoading(false);
      }
    });

    const unsubscribeTemplates = onSnapshot(query(collection(db, 'templates')), async (snap) => {
      try {
        if (snap.empty) {
          setTemplates([]);
        } else {
          const templates = snap.docs.map(d => ({ id: d.id, ...d.data() } as any));
          setTemplates(templates);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'templates');
        setTemplates([]); // fallback
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeTemplates();
    };
  }, [setUser, setAuthLoading, setTemplates]);

  return <>{children}</>;
}
