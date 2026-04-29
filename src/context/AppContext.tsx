import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Contact, UserAccount, Institution, Announcement } from '../types';
import { INSTITUTION_DB } from '../data/constants';
import {
  setUserAccountKCode,
  ensureFamilyGroupAndSync,
} from '../api/supabase';

const STORAGE_FAMILY = 'kcode_family_passphrase';
const STORAGE_INSTITUTION = 'kcode_institution_passphrase';
const STORAGE_CONTACTS = 'kcode_contacts';
const STORAGE_USER = 'kcode_user_account';

const DEFAULT_CONTACTS: Contact[] = [
  { id: '1', name: '광명시청', number: '02-2680-2114', type: 'institution', alias: '복지지원팀', emoji: '🏛️' },
  { id: '2', name: '우리 아들', number: '010-1234-5678', type: 'family', alias: '귀염둥이', emoji: '🐣' },
];

type SetupType = 'family' | 'institution';

interface AppContextValue {
  // Home tab
  homeTab: SetupType;
  setHomeTab: (v: SetupType) => void;
  isEnabled: boolean;
  setIsEnabled: (v: boolean) => void;

  // Passphrases
  familyPassphrase: string;
  institutionPassphrase: string;
  setFamilyPassphrase: (v: string) => void;
  setInstitutionPassphrase: (v: string) => void;
  tempPassphrase: string;
  setTempPassphrase: (v: string) => void;
  setupType: SetupType;
  setSetupType: (v: SetupType) => void;
  savePassphrase: () => Promise<void>;

  // Contacts
  contacts: Contact[];
  setContacts: React.Dispatch<React.SetStateAction<Contact[]>>;
  addOrUpdateContact: (data: { name: string; number: string; alias: string }, formType: SetupType, editingId?: string) => void;
  deleteContact: (id: string) => void;

  // Auth (local-only for now)
  user: UserAccount | null;
  isLoggedIn: boolean;
  persistSession: (account: UserAccount) => void;
  clearSession: () => void;
  showLoginPopup: boolean;
  setShowLoginPopup: (v: boolean) => void;
  checkAuth: (action: () => void) => void;

  // UI
  isMenuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  showResetConfirm: boolean;
  setShowResetConfirm: (v: boolean) => void;
  resetAll: () => void;

  // Simulator
  isSimulating: boolean;
  simulatedCaller: Contact | null;
  startSimulation: (contact: Contact) => void;
  stopSimulation: () => void;

  // Selection (for detail screens)
  selectedInstitution: Institution | null;
  setSelectedInstitution: (v: Institution | null) => void;
  selectedAnnouncement: Announcement | null;
  setSelectedAnnouncement: (v: Announcement | null) => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;

  // Data
  institutionDB: Institution[];
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [familyPassphrase, setFamilyPassphraseState] = useState('');
  const [institutionPassphrase, setInstitutionPassphraseState] = useState('');
  const [tempPassphrase, setTempPassphrase] = useState('');
  const [setupType, setSetupType] = useState<SetupType>('family');
  const [contacts, setContacts] = useState<Contact[]>(DEFAULT_CONTACTS);
  const [user, setUser] = useState<UserAccount | null>(null);
  const [showLoginPopup, setShowLoginPopup] = useState(false);
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulatedCaller, setSimulatedCaller] = useState<Contact | null>(null);
  const [selectedInstitution, setSelectedInstitution] = useState<Institution | null>(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const [homeTab, setHomeTab] = useState<SetupType>('family');
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [fam, inst, rawContacts, rawUser] = await Promise.all([
          AsyncStorage.getItem(STORAGE_FAMILY),
          AsyncStorage.getItem(STORAGE_INSTITUTION),
          AsyncStorage.getItem(STORAGE_CONTACTS),
          AsyncStorage.getItem(STORAGE_USER),
        ]);
        if (fam != null) setFamilyPassphraseState(fam);
        if (inst != null) setInstitutionPassphraseState(inst);
        if (rawContacts != null) {
          try {
            const parsed = JSON.parse(rawContacts) as Contact[];
            if (Array.isArray(parsed)) setContacts(parsed);
          } catch (_) {}
        }
        if (rawUser != null) {
          try {
            const parsed = JSON.parse(rawUser) as UserAccount;
            if (parsed?.id) setUser(parsed);
          } catch (_) {}
        }
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  const setFamilyPassphrase = useCallback((v: string) => {
    setFamilyPassphraseState(v);
    AsyncStorage.setItem(STORAGE_FAMILY, v);
  }, []);
  const setInstitutionPassphrase = useCallback((v: string) => {
    setInstitutionPassphraseState(v);
    AsyncStorage.setItem(STORAGE_INSTITUTION, v);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_CONTACTS, JSON.stringify(contacts));
  }, [contacts, hydrated]);

  const savePassphrase = useCallback(async () => {
    const trimmed = tempPassphrase.trim();
    if (setupType === 'family') {
      setFamilyPassphrase(trimmed);
    } else {
      setInstitutionPassphrase(trimmed);
    }
    if (user?.id && trimmed) {
      if (setupType === 'family') {
        const { error } = await ensureFamilyGroupAndSync(user.id, trimmed);
        if (error) {
          console.warn('ensureFamilyGroupAndSync', error);
        }
      } else {
        const { data, error } = await setUserAccountKCode(user.id, trimmed, 'institution');
        if (!error && data) {
          setUser((prev) => (prev ? { ...prev, institution_passphrase: data.institution_passphrase ?? null } : null));
          AsyncStorage.setItem(STORAGE_USER, JSON.stringify({ ...user, institution_passphrase: data.institution_passphrase ?? null }));
        }
      }
      setUser((prev) =>
        prev
          ? {
              ...prev,
              family_passphrase: setupType === 'family' ? trimmed : prev.family_passphrase ?? null,
              institution_passphrase: setupType === 'institution' ? trimmed : prev.institution_passphrase ?? null,
            }
          : null
      );
      const updated: UserAccount = {
        ...user,
        family_passphrase: setupType === 'family' ? trimmed : user.family_passphrase ?? null,
        institution_passphrase: setupType === 'institution' ? trimmed : user.institution_passphrase ?? null,
      };
      AsyncStorage.setItem(STORAGE_USER, JSON.stringify(updated));
    }
    setTempPassphrase('');
  }, [tempPassphrase, setupType, user, setFamilyPassphrase, setInstitutionPassphrase]);

  const addOrUpdateContact = useCallback(
    (data: { name: string; number: string; alias: string }, formType: SetupType, editingId?: string) => {
      if (editingId) {
        setContacts((prev) =>
          prev.map((c) => (c.id === editingId ? { ...c, ...data } : c))
        );
      } else {
        const newContact: Contact = {
          id: Math.random().toString(36).slice(2, 11),
          ...data,
          type: formType,
          emoji: formType === 'family' ? '👤' : '🏢',
        };
        setContacts((prev) => [...prev, newContact]);
      }
    },
    []
  );

  const deleteContact = useCallback((id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const persistSession = useCallback((account: UserAccount) => {
    setUser(account);
    AsyncStorage.setItem(STORAGE_USER, JSON.stringify(account));
    setFamilyPassphrase(account.family_passphrase ?? '');
    setInstitutionPassphrase(account.institution_passphrase ?? '');
  }, [setFamilyPassphrase, setInstitutionPassphrase]);

  const clearSession = useCallback(() => {
    setUser(null);
    AsyncStorage.removeItem(STORAGE_USER);
  }, []);

  const checkAuth = useCallback(
    (action: () => void) => {
      if (!user) setShowLoginPopup(true);
      else action();
    },
    [user]
  );

  const resetAll = useCallback(() => {
    setFamilyPassphraseState('');
    setInstitutionPassphraseState('');
    setTempPassphrase('');
    setContacts(DEFAULT_CONTACTS);
    AsyncStorage.removeItem(STORAGE_FAMILY);
    AsyncStorage.removeItem(STORAGE_INSTITUTION);
    setShowResetConfirm(false);
  }, [setFamilyPassphrase, setInstitutionPassphrase]);

  const startSimulation = useCallback((contact: Contact) => {
    setSimulatedCaller(contact);
    setIsSimulating(true);
  }, []);
  const stopSimulation = useCallback(() => {
    setIsSimulating(false);
    setSimulatedCaller(null);
  }, []);

  const value: AppContextValue = {
    homeTab,
    setHomeTab,
    isEnabled,
    setIsEnabled,
    familyPassphrase,
    institutionPassphrase,
    setFamilyPassphrase,
    setInstitutionPassphrase,
    tempPassphrase,
    setTempPassphrase,
    setupType,
    setSetupType,
    savePassphrase,
    contacts,
    setContacts,
    addOrUpdateContact,
    deleteContact,
    user,
    isLoggedIn: !!user,
    persistSession,
    clearSession,
    showLoginPopup,
    setShowLoginPopup,
    checkAuth,
    isMenuOpen,
    setMenuOpen,
    showResetConfirm,
    setShowResetConfirm,
    resetAll,
    isSimulating,
    simulatedCaller,
    startSimulation,
    stopSimulation,
    selectedInstitution,
    setSelectedInstitution,
    selectedAnnouncement,
    setSelectedAnnouncement,
    searchQuery,
    setSearchQuery,
    institutionDB: INSTITUTION_DB,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
