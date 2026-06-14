import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  type User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../firebase/config';
import { useToast } from './ToastContext';

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  profileImage: string;
  loginProvider: 'email' | 'google' | 'demo';
  createdAt: number;
  lastLoginAt: number;
  fcmToken?: string;
}

interface AuthContextType {
  user: FirebaseUser | { uid: string; email: string; displayName: string } | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  switchGoogleAccount: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { showToast } = useToast();

  // Load profile from Firestore or localStorage
  const loadProfile = async (uid: string, fallbackEmail: string, provider: 'email' | 'google' | 'demo') => {
    if (isFirebaseConfigured && db) {
      try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const profileData = userSnap.data() as UserProfile;
          // Update last login
          await updateDoc(userRef, { lastLoginAt: Date.now() });
          setUserProfile({ ...profileData, lastLoginAt: Date.now() });
        } else {
          // Create new profile
          const newProfile: UserProfile = {
            userId: uid,
            name: user?.displayName || fallbackEmail.split('@')[0],
            email: fallbackEmail,
            profileImage: `https://api.dicebear.com/7.x/bottts/svg?seed=${uid}`,
            loginProvider: provider,
            createdAt: Date.now(),
            lastLoginAt: Date.now()
          };
          await setDoc(userRef, newProfile);
          setUserProfile(newProfile);
        }
      } catch (err) {
        console.error('Failed to sync profile from Firestore:', err);
      }
    } else {
      // LocalStorage backup
      const localProfilesKey = 'gameprice_profiles';
      const stored = localStorage.getItem(localProfilesKey);
      const profiles = stored ? JSON.parse(stored) : {};
      
      if (profiles[uid]) {
        profiles[uid].lastLoginAt = Date.now();
        localStorage.setItem(localProfilesKey, JSON.stringify(profiles));
        setUserProfile(profiles[uid]);
      } else {
        const newProfile: UserProfile = {
          userId: uid,
          name: fallbackEmail.split('@')[0],
          email: fallbackEmail,
          profileImage: `https://api.dicebear.com/7.x/bottts/svg?seed=${uid}`,
          loginProvider: provider,
          createdAt: Date.now(),
          lastLoginAt: Date.now()
        };
        profiles[uid] = newProfile;
        localStorage.setItem(localProfilesKey, JSON.stringify(profiles));
        setUserProfile(newProfile);
      }
    }
  };

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          setUser(firebaseUser);
          await loadProfile(firebaseUser.uid, firebaseUser.email || '', firebaseUser.providerData[0]?.providerId === 'google.com' ? 'google' : 'email');
        } else {
          setUser(null);
          setUserProfile(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Offline mode auto-login check
      const savedUser = localStorage.getItem('gameprice_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        loadProfile(parsed.uid, parsed.email, 'demo');
      }
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await signInWithEmailAndPassword(auth, email, password);
        showToast('Successfully signed in!', 'success');
      } else {
        // Simple demo password verification
        const localUsers = JSON.parse(localStorage.getItem('gameprice_demo_users') || '[]');
        const found = localUsers.find((u: any) => u.email === email && u.password === password);
        
        if (found || (email === 'admin@gameprice.ai' && password === 'admin') || (email === '123@123' && password === '1234')) {
          const uid = found?.uid || 'demo-admin-uid';
          const name = found?.name || 'Administrator';
          const mockUser = { uid, email, displayName: name };
          localStorage.setItem('gameprice_user', JSON.stringify(mockUser));
          setUser(mockUser);
          await loadProfile(uid, email, 'demo');
          showToast('Signed in to Demo Mode!', 'success');
        } else {
          throw new Error('Invalid credentials. Use admin@gameprice.ai / admin or register a new one.');
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to login', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        if (res.user) {
          await updateProfile(res.user, { displayName: name });
        }
        showToast('Account created successfully!', 'success');
      } else {
        // Register demo user locally
        const localUsers = JSON.parse(localStorage.getItem('gameprice_demo_users') || '[]');
        if (localUsers.some((u: any) => u.email === email)) {
          throw new Error('Email already registered.');
        }
        const uid = 'demo-' + Math.random().toString(36).substring(2, 9);
        localUsers.push({ uid, email, password, name });
        localStorage.setItem('gameprice_demo_users', JSON.stringify(localUsers));
        
        const mockUser = { uid, email, displayName: name };
        localStorage.setItem('gameprice_user', JSON.stringify(mockUser));
        setUser(mockUser);
        await loadProfile(uid, email, 'demo');
        showToast('Demo account registered!', 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to register', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await signInWithPopup(auth, googleProvider);
        showToast('Google sign-in successful!', 'success');
      } else {
        // Mock Google login
        const mockUser = { uid: 'demo-google-uid', email: 'google.gamer@gmail.com', displayName: 'Google Gamer' };
        localStorage.setItem('gameprice_user', JSON.stringify(mockUser));
        setUser(mockUser);
        await loadProfile(mockUser.uid, mockUser.email, 'google');
        showToast('Google Sign-In Simulated (Demo Mode)', 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Google Sign-in failed', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const switchGoogleAccount = async () => {
    setLoading(true);
    try {
      // Sign out first to clear cached Google session
      if (isFirebaseConfigured && auth) {
        await signOut(auth);
      } else {
        localStorage.removeItem('gameprice_user');
      }
      setUser(null);
      setUserProfile(null);
      // Re-trigger Google login with account chooser
      await loginWithGoogle();
    } catch (err: any) {
      showToast(err.message || 'Failed to switch account', 'error');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth) {
        await signOut(auth);
      } else {
        localStorage.removeItem('gameprice_user');
        setUser(null);
        setUserProfile(null);
      }
      showToast('Logged out successfully', 'info');
    } catch (err: any) {
      showToast(err.message || 'Logout failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      if (isFirebaseConfigured && auth) {
        await sendPasswordResetEmail(auth, email);
        showToast('Password reset email sent!', 'success');
      } else {
        showToast('Password reset link simulated for ' + email, 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'Password reset request failed', 'error');
      throw err;
    }
  };

  const updateName = async (name: string) => {
    if (!userProfile) return;
    try {
      if (isFirebaseConfigured && auth?.currentUser && db) {
        await updateProfile(auth.currentUser, { displayName: name });
        const userRef = doc(db, 'users', userProfile.userId);
        await updateDoc(userRef, { name });
      } else {
        // Sync local storage
        const localProfilesKey = 'gameprice_profiles';
        const profiles = JSON.parse(localStorage.getItem(localProfilesKey) || '{}');
        if (profiles[userProfile.userId]) {
          profiles[userProfile.userId].name = name;
          localStorage.setItem(localProfilesKey, JSON.stringify(profiles));
        }
      }
      setUserProfile((prev: any) => prev ? { ...prev, name } : null);
      showToast('Profile updated!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update name', 'error');
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      userProfile,
      loading,
      login,
      register,
      loginWithGoogle,
      switchGoogleAccount,
      logout,
      resetPassword,
      updateName
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
