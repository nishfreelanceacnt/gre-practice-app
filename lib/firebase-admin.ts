import type { App } from 'firebase-admin/app';

let adminApp: App | null = null;

function getAdminApp(): App {
  if (adminApp) return adminApp;

  const { initializeApp, getApps, cert } = require('firebase-admin/app') as typeof import('firebase-admin/app');

  const existing = getApps();
  if (existing.length) {
    adminApp = existing[0];
    return adminApp;
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccountJson) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON env var is not set');
  }

  const serviceAccount = JSON.parse(serviceAccountJson);
  adminApp = initializeApp({
    credential: cert(serviceAccount),
    projectId: serviceAccount.project_id,
  });
  return adminApp;
}

export function adminDb() {
  const { getFirestore } = require('firebase-admin/firestore') as typeof import('firebase-admin/firestore');
  return getFirestore(getAdminApp());
}

export function adminAuth() {
  const { getAuth } = require('firebase-admin/auth') as typeof import('firebase-admin/auth');
  return getAuth(getAdminApp());
}

export async function verifyIdToken(token: string) {
  return adminAuth().verifyIdToken(token);
}
