import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  onSnapshot, 
  writeBatch,
  getDocFromServer
} from 'firebase/firestore';
import { OS, OSAlert } from './types';

const firebaseConfig = {
  apiKey: "AIzaSyAqbi-RCs7WnVGcp067RMDFMUg4s1hj6vM",
  authDomain: "controle-de-ordens-de-se-6518a.firebaseapp.com",
  projectId: "controle-de-ordens-de-se-6518a",
  storageBucket: "controle-de-ordens-de-se-6518a.firebasestorage.app",
  messagingSenderId: "501485849741",
  appId: "1:501485849741:web:dca0219d53d142242ae6c4",
  measurementId: "G-QFWP5SLDVD"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Firebase connection validated successfully.');
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Subscribe to OS collection with initial seeding if empty
export function subscribeToOSList(initialOS: OS[], onUpdate: (list: OS[]) => void, onError: (err: any) => void) {
  const osCollection = collection(db, 'osList');
  return onSnapshot(osCollection, async (snapshot) => {
    if (snapshot.empty && initialOS.length > 0) {
      // Seed if empty
      try {
        const batch = writeBatch(db);
        initialOS.forEach((os) => {
          const docRef = doc(db, 'osList', os.id);
          batch.set(docRef, os);
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'osList-seed');
      }
    } else {
      const list: OS[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as OS);
      });
      // Sort by id to maintain alphabetical/numerical order
      list.sort((a, b) => a.id.localeCompare(b.id));
      onUpdate(list);
    }
  }, (err) => {
    onError(err);
    handleFirestoreError(err, OperationType.LIST, 'osList');
  });
}

// Subscribe to alerts collection
export function subscribeToAlerts(onUpdate: (alerts: OSAlert[]) => void, onError: (err: any) => void) {
  const alertsCollection = collection(db, 'alerts');
  return onSnapshot(alertsCollection, (snapshot) => {
    const list: OSAlert[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as OSAlert);
    });
    // Sort by descending alert ID (based on creation time/string representation)
    list.sort((a, b) => b.id.localeCompare(a.id));
    onUpdate(list);
  }, (err) => {
    onError(err);
    handleFirestoreError(err, OperationType.LIST, 'alerts');
  });
}

// Single OS update/save helper
export async function saveOSInFirestore(os: OS): Promise<void> {
  const docRef = doc(db, 'osList', os.id);
  try {
    await setDoc(docRef, os);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `osList/${os.id}`);
  }
}

// Single Alert save helper
export async function saveAlertInFirestore(alert: OSAlert): Promise<void> {
  const docRef = doc(db, 'alerts', alert.id);
  try {
    await setDoc(docRef, alert);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `alerts/${alert.id}`);
  }
}

// Bulk update helpers for Backup restore
export async function restoreBackupInFirestore(osList: OS[], alerts: OSAlert[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    
    osList.forEach((os) => {
      const docRef = doc(db, 'osList', os.id);
      batch.set(docRef, os);
    });

    alerts.forEach((alert) => {
      const docRef = doc(db, 'alerts', alert.id);
      batch.set(docRef, alert);
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'backup-restore');
  }
}
