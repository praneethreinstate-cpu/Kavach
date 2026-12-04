import {
  createContext,
  useContext,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";

import {
  PLANS,
  DEFAULT_PLAN,
  type PlanType,
  type PlanConfig,
} from "../constants/plans";

export type PasswordEntry = {
  id: string;
  website: string;
  username: string;
  password: string;
};

export type CardEntry = {
  id: string;
  bankName: string;
  cardHolder: string;
  cardNumber?: string;
  lastFour: string;
  expiry: string;
  cardType: "Debit" | "Credit";
};

export type BankAccountType = "Savings" | "Current" | "Salary" | "Others";

export type BankAccount = {
  id: string;
  bankName: string;
  holderName: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  accountType: BankAccountType;
};

export type ProfileData = {
  name: string;
  username: string;
  email: string;
  mobile: string;
};

export type DocumentCategory =
  | "Identity"
  | "Education"
  | "Financial"
  | "Medical"
  | "Others";

export type VaultDocument = {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  uri: string;
  addedAt: number;
  category?: DocumentCategory;
};

export type RecentlyViewedPassword = {
  id: string;
  website: string;
  username: string;
  viewedAt: number;
};

const defaultProfile: ProfileData = {
  name: "Kavach User",
  username: "admin",
  email: "demo@example.com",
  mobile: "",
};

type VaultContextType = {
  passwords: PasswordEntry[];
  setPasswords: Dispatch<SetStateAction<PasswordEntry[]>>;
  cards: CardEntry[];
  setCards: Dispatch<SetStateAction<CardEntry[]>>;
  bankAccounts: BankAccount[];
  addBankAccount: (account: BankAccount) => void;
  updateBankAccount: (id: string, account: Omit<BankAccount, "id">) => void;
  removeBankAccount: (id: string) => void;
  profile: ProfileData;
  setProfile: Dispatch<SetStateAction<ProfileData>>;
  documents: VaultDocument[];
  addDocument: (document: VaultDocument) => void;
  removeDocument: (id: string) => void;
  recentlyViewed: RecentlyViewedPassword[];
  addRecentlyViewed: (item: Omit<RecentlyViewedPassword, "viewedAt">) => void;
  removeRecentlyViewed: (id: string) => void;
  clearRecentlyViewed: () => void;
  plan: PlanType;
  planConfig: PlanConfig;
  changePlan: (newPlan: PlanType) => boolean;
  canAddPassword: boolean;
  canAddCard: boolean;
  canAccessCards: boolean;
  resetSession: () => void;
};

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [passwords, setPasswords] = useState<PasswordEntry[]>([]);
  const [cards, setCards] = useState<CardEntry[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedPassword[]>([]);
  const [plan, setPlan] = useState<PlanType>(DEFAULT_PLAN);

  // Bank account operations
  const addBankAccount = (account: BankAccount) => {
    setBankAccounts((previous) => [...previous, account]);
  };

  const updateBankAccount = (id: string, account: Omit<BankAccount, "id">) => {
    setBankAccounts((previous) =>
      previous.map((item) => item.id === id ? { ...account, id } : item)
    );
  };

  const removeBankAccount = (id: string) => {
    setBankAccounts((previous) => previous.filter((item) => item.id !== id));
  };

  const addDocument = (document: VaultDocument) => {
    setDocuments((previous) => [
      { ...document, category: document.category ?? "Others" },
      ...previous,
    ]);
  };

  const removeDocument = (id: string) => {
    setDocuments((previous) => previous.filter((document) => document.id !== id));
  };

  const planConfig = PLANS[plan];
  const canAddPassword = passwords.length < planConfig.passwordLimit;
  const canAddCard = planConfig.cardsAllowed && cards.length < planConfig.cardLimit;
  const canAccessCards = planConfig.cardsAllowed;

  const changePlan = (newPlan: PlanType): boolean => {
    if (newPlan === plan) return true;
    const target = PLANS[newPlan];
    if (passwords.length > target.passwordLimit || cards.length > target.cardLimit) {
      return false;
    }
    if (newPlan === "Free" && passwords.length > 0) return false;
    setPlan(newPlan);
    return true;
  };

  const addRecentlyViewed = (item: Omit<RecentlyViewedPassword, "viewedAt">) => {
    setRecentlyViewed((previous) => [
      {
        id: item.id,
        website: item.website,
        username: item.username,
        viewedAt: Date.now(),
      },
      ...previous.filter((entry) => entry.id !== item.id),
    ].slice(0, 5));
  };

  const removeRecentlyViewed = (id: string) => {
    setRecentlyViewed((previous) => previous.filter((entry) => entry.id !== id));
  };

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
  };

  const resetSession = () => {
    setPasswords([]);
    setCards([]);
    setBankAccounts([]);
    setProfile(defaultProfile);
    setDocuments([]);
    setRecentlyViewed([]);
    setPlan(DEFAULT_PLAN);
  };

  return (
    <VaultContext.Provider value={{
      passwords,
      setPasswords,
      cards,
      setCards,
      bankAccounts,
      addBankAccount,
      updateBankAccount,
      removeBankAccount,
      profile,
      setProfile,
      documents,
      addDocument,
      removeDocument,
      recentlyViewed,
      addRecentlyViewed,
      removeRecentlyViewed,
      clearRecentlyViewed,
      plan,
      planConfig,
      changePlan,
      canAddPassword,
      canAddCard,
      canAccessCards,
      resetSession,
    }}>
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error("useVault must be used within VaultProvider");
  }
  return context;
}
