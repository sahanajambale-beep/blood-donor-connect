// ─────────────────────────────────────────────────────────────
// FIREBASE SETUP — Connected to blood-donor-connect project
// ─────────────────────────────────────────────────────────────

import { initializeApp } from 'firebase/app';
import {
  initializeFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { sortNewestFirst, sortByUrgency, COMPATIBLE_DONORS, restingUntil } from './utils';

const firebaseConfig = {
  apiKey: 'AIzaSyAA2lhDKLepSdkgUUutxQ1lwDDU5-PNL_I',
  authDomain: 'blood-donor-connect-cf4fb.firebaseapp.com',
  projectId: 'blood-donor-connect-cf4fb',
  storageBucket: 'blood-donor-connect-cf4fb.firebasestorage.app',
  messagingSenderId: '672862214382',
  appId: '1:672862214382:web:1739ba27b6ccb9e9b0bbff',
};

const app = initializeApp(firebaseConfig);

// React Native does not support Firestore's default browser streaming
// connection, so we force long-polling to stop reads/writes hanging.
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false,
});

// ---- Donors ----
export async function registerDonor(donor) {
  // donor = { name, phone, email, city, age, gender, bloodGroup, available,
  //           history: [{ date, place }], lastDonation, totalDonations }
  return addDoc(collection(db, 'donors'), {
    ...donor,
    createdAt: serverTimestamp(),
  });
}

export async function findDonorsByBloodGroup(bloodGroup, city, onlyReady, includeCompatible) {
  const groups = includeCompatible ? COMPATIBLE_DONORS[bloodGroup] : [bloodGroup];
  // One "in" filter only, so no composite index is needed.
  const q = query(collection(db, 'donors'), where('bloodGroup', 'in', groups));
  const snapshot = await getDocs(q);
  let list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

  // City match is done here so "belagavi" and "Belagavi" both work.
  if (city && city.trim().length > 0) {
    const c = city.trim().toLowerCase();
    list = list.filter((d) => (d.city || '').toLowerCase().includes(c));
  }
  // "Ready" = marked available and not inside the suggested rest period.
  const isReady = (d) => d.available !== false && !restingUntil(d);
  if (onlyReady) {
    list = list.filter(isReady);
  }
  // Exact matches first, then ready donors, then those with more donations.
  list.sort((a, b) => {
    const ea = a.bloodGroup === bloodGroup ? 0 : 1;
    const eb = b.bloodGroup === bloodGroup ? 0 : 1;
    if (ea !== eb) return ea - eb;
    const ra = isReady(a) ? 0 : 1;
    const rb = isReady(b) ? 0 : 1;
    if (ra !== rb) return ra - rb;
    return (b.totalDonations || 0) - (a.totalDonations || 0);
  });
  return list;
}

// ---- Emergency Requests ----
export async function postRequest(request) {
  // request = { patientName, bloodGroup, unitsNeeded, hospital, doctorWard,
  //             city, contact, contactEmail, urgency, notes }
  return addDoc(collection(db, 'requests'), {
    ...request,
    status: 'active',
    createdAt: serverTimestamp(),
  });
}

// status is 'active' or 'fulfilled'. One filter only, so no index is needed.
export async function getRequestsByStatus(status) {
  const q = query(collection(db, 'requests'), where('status', '==', status));
  const snapshot = await getDocs(q);
  const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  // Active requests: most urgent first. Fulfilled history: newest first.
  return status === 'active' ? sortByUrgency(list) : sortNewestFirst(list);
}

export async function closeRequest(requestId) {
  return updateDoc(doc(db, 'requests', requestId), {
    status: 'fulfilled',
    fulfilledAt: serverTimestamp(),
  });
}

// ---- Home screen stats ----
export async function getStats() {
  const [donorsSnap, requestsSnap] = await Promise.all([
    getDocs(collection(db, 'donors')),
    getDocs(query(collection(db, 'requests'), where('status', '==', 'active'))),
  ]);
  return { donors: donorsSnap.size, requests: requestsSnap.size };
}
