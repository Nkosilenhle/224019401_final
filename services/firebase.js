import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { getDatabase, ref, set, push, get, query, orderByChild, equalTo } from 'firebase/database';


const firebaseConfig = {
  apiKey: "AIzaSyBNnmXjzZoOwE7dLvwvO767pPply7rVfOQ",
  authDomain: "hotelbook-27d77.firebaseapp.com",
  projectId: "hotelbook-27d77",
  storageBucket: "hotelbook-27d77.firebasestorage.app",
  messagingSenderId: "747435398239",
  appId: "1:747435398239:web:8fbf11fbd72a56a15877ea",
  measurementId: "G-GQWC178BJS"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);

export const signUp = (email, password) => createUserWithEmailAndPassword(auth, email, password);
export const signIn = (email, password) => signInWithEmailAndPassword(auth, email, password);
export const logout = () => signOut(auth);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);

export const saveBooking = async (userId, bookingData) => {
  const bookingsRef = ref(database, 'bookings');
  const newBookingRef = push(bookingsRef);
  await set(newBookingRef, {
    userId,
    ...bookingData,
    createdAt: new Date().toISOString()
  });
  return newBookingRef.key;
};

export const getBookings = async (userId) => {
  const bookingsRef = ref(database, 'bookings');
  const bookingsQuery = query(bookingsRef, orderByChild('userId'), equalTo(userId));
  const snapshot = await get(bookingsQuery);
  
  if (!snapshot.exists()) return [];
  
  const bookings = [];
  snapshot.forEach((child) => {
    bookings.push({
      id: child.key,
      ...child.val()
    });
  });
  return bookings;
};

export const saveReview = async (hotelId, reviewData) => {
  const reviewsRef = ref(database, 'reviews');
  const newReviewRef = push(reviewsRef);
  await set(newReviewRef, {
    hotelId,
    ...reviewData,
    createdAt: new Date().toISOString()
  });
  return newReviewRef.key;
};

export const getReviews = async (hotelId) => {
  const reviewsRef = ref(database, 'reviews');
  const reviewsQuery = query(reviewsRef, orderByChild('hotelId'), equalTo(hotelId));
  const snapshot = await get(reviewsQuery);
  
  if (!snapshot.exists()) return [];
  
  const reviews = [];
  snapshot.forEach((child) => {
    reviews.push({
      id: child.key,
      ...child.val()
    });
  });
  return reviews;
};

export const saveUserProfile = async (userId, profileData) => {
  const userRef = ref(database, `users/${userId}`);
  await set(userRef, {
    ...profileData,
    createdAt: new Date().toISOString()
  });
};

export const getUserProfile = async (userId) => {
  const userRef = ref(database, `users/${userId}`);
  const snapshot = await get(userRef);
  return snapshot.exists() ? snapshot.val() : null;
};
