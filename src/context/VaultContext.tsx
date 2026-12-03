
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

// Password type

export type PasswordEntry = {
  id: string;
  website: string;
  username: string;
  password: string;
};

// Card type

export type CardEntry = {
  id: string;
  bankName: string;
  cardHolder: string;
  cardNumber?: string;
  lastFour: string;
  expiry: string;
  cardType: "Debit" | "Credit";
};

// Profile type

export type ProfileData = {
  name: string;
  username: string;
  email: string;
  mobile: string;
};

// Recently viewed type

export type RecentlyViewedPassword = {
  id: string;
  website: string;
  username: string;
  viewedAt: number;
};

// Default profile

const defaultProfile: ProfileData = {
  name: "Kavach User",
  username: "admin",
  email: "demo@example.com",
  mobile: "",
};

// Context type

type VaultContextType = {
  passwords: PasswordEntry[];

  setPasswords: Dispatch<
    SetStateAction<PasswordEntry[]>
  >;

  cards: CardEntry[];

  setCards: Dispatch<
    SetStateAction<CardEntry[]>
  >;

  profile: ProfileData;

  setProfile: Dispatch<
    SetStateAction<ProfileData>
  >;

  recentlyViewed: RecentlyViewedPassword[];

  addRecentlyViewed: (
    item: Omit<RecentlyViewedPassword, "viewedAt">
  ) => void;

  removeRecentlyViewed: (id: string) => void;

  clearRecentlyViewed: () => void;

  // Subscription properties

  plan: PlanType;

  planConfig: PlanConfig;

  changePlan: (newPlan: PlanType) => boolean;

  canAddPassword: boolean;

  canAddCard: boolean;

  canAccessCards: boolean;

  resetSession: () => void;
};

// Create context

const VaultContext = createContext<
  VaultContextType | undefined
>(undefined);

// Provider

export function VaultProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Password state

  const [passwords, setPasswords] =
    useState<PasswordEntry[]>([]);

  // Card state

  const [cards, setCards] =
    useState<CardEntry[]>([]);

  // Profile state

  const [profile, setProfile] =
    useState<ProfileData>(defaultProfile);

  // Recently viewed state

  const [recentlyViewed, setRecentlyViewed] =
    useState<RecentlyViewedPassword[]>([]);

  // Subscription state

  const [plan, setPlan] =
    useState<PlanType>(DEFAULT_PLAN);

  const planConfig = PLANS[plan];

  // Check password limit

  const canAddPassword =
    passwords.length < planConfig.passwordLimit;

  // Check card limit

  const canAddCard =
    planConfig.cardsAllowed &&
    cards.length < planConfig.cardLimit;

  // Check Cards access

  const canAccessCards =
    planConfig.cardsAllowed;

  // Change subscription plan

  const changePlan = (
    newPlan: PlanType
  ): boolean => {
    if (newPlan === plan) {
      return true;
    }

    const target = PLANS[newPlan];

    // Prevent downgrades that exceed limits

    if (
      passwords.length > target.passwordLimit ||
      cards.length > target.cardLimit
    ) {
      return false;
    }

    // Temporarily prevent downgrade to Free
    // when saved credentials exist.

    if (
      newPlan === "Free" &&
      passwords.length > 0
    ) {
      return false;
    }

    setPlan(newPlan);

    return true;
  };

  // Add recently viewed password

  const addRecentlyViewed = (
    item: Omit<RecentlyViewedPassword, "viewedAt">
  ) => {
    setRecentlyViewed((previous) =>
      [
        {
          id: item.id,
          website: item.website,
          username: item.username,
          viewedAt: Date.now(),
        },
        ...previous.filter(
          (entry) => entry.id !== item.id
        ),
      ].slice(0, 5)
    );
  };

  // Remove recently viewed password

  const removeRecentlyViewed = (id: string) => {
    setRecentlyViewed((previous) =>
      previous.filter(
        (entry) => entry.id !== id
      )
    );
  };

  // Clear recently viewed history

  const clearRecentlyViewed = () => {
    setRecentlyViewed([]);
  };

  // Reset demo session

  const resetSession = () => {
    setPasswords([]);
    setCards([]);
    setProfile(defaultProfile);
    setRecentlyViewed([]);
    setPlan(DEFAULT_PLAN);
  };

  return (
    <VaultContext.Provider
      value={{
        passwords,
        setPasswords,

        cards,
        setCards,

        profile,
        setProfile,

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
      }}
    >
      {children}
    </VaultContext.Provider>
  );
}

// Custom hook

export function useVault() {
  const context = useContext(VaultContext);

  if (!context) {
    throw new Error(
      "useVault must be used within VaultProvider"
    );
  }

  return context;
}
