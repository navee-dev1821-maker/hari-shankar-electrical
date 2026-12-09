/**
 * Cloud-Ready Firebase Configuration Adapter.
 * When VITE_FIREBASE_* environment variables are configured, services can
 * sync with Firebase Firestore / Auth. Until then, the app seamlessly uses
 * localStorage as its primary offline-first persistence layer.
 */

export interface FirebaseConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export const firebaseConfig: FirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

/**
 * Generic async cloud-sync hook placeholder.
 * Replace with `setDoc(doc(db, collection, id), data)` when Firebase SDK is enabled.
 */
export async function syncCollectionToCloud<T>(
  _collectionName: string,
  _payload: T
): Promise<{ synced: boolean; mode: 'firebase' | 'localStorage' }> {
  if (!isFirebaseConfigured()) {
    return { synced: false, mode: 'localStorage' };
  }
  return { synced: true, mode: 'firebase' };
}
