
export type PlanType = "Free" | "Pro" | "Plus";

export type PlanConfig = {
  name: PlanType;
  description: string;
  passwordLimit: number;
  cardLimit: number;
  emailOnly: boolean;
  cardsAllowed: boolean;
  color: string;
  features: string[];
};

export const PLANS: Record<PlanType, PlanConfig> = {
  Free: {
    name: "Free",
    description: "For basic personal use",
    passwordLimit: 1,
    cardLimit: 0,
    emailOnly: true,
    cardsAllowed: false,
    color: "#898b80",
    features: [
      "Save 1 email password",
      "Email credentials only",
      "View, edit and delete password",
      "No card storage",
    ],
  },

  Pro: {
    name: "Pro",
    description: "For everyday personal use",
    passwordLimit: 25,
    cardLimit: 5,
    emailOnly: false,
    cardsAllowed: true,
    color: "#263c29",
    features: [
      "Save up to 25 passwords",
      "Save up to 5 cards",
      "Multiple account credentials",
      "Debit and credit card storage",
      "Full vault management",
    ],
  },

  Plus: {
    name: "Plus",
    description: "The complete Kavach experience",
    passwordLimit: Infinity,
    cardLimit: Infinity,
    emailOnly: false,
    cardsAllowed: true,
    color: "#ad8c45",
    features: [
      "Unlimited passwords",
      "Unlimited cards",
      "Multiple account credentials",
      "Debit and credit card storage",
      "All Pro features",
    ],
  },
};

export const DEFAULT_PLAN: PlanType = "Free";
