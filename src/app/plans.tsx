
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";

import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import {
  ArrowLeft,
  UserRound,
  ShieldCheck,
  Crown,
  Check,
  Lock,
} from "lucide-react-native";

import { COLORS } from "../constants/colors";
import { PLANS, type PlanType } from "../constants/plans";
import { useVault } from "../context/VaultContext";

const planIcons = {
  Free: UserRound,
  Pro: ShieldCheck,
  Plus: Crown,
};

const planNames: PlanType[] = [
  "Free",
  "Pro",
  "Plus",
];

export default function Plans() {
  const {
    plan,
    planConfig,
    passwords,
    cards,
    changePlan,
  } = useVault();

  const CurrentIcon = planIcons[plan];

  const handleChangePlan = (newPlan: PlanType) => {
    if (newPlan === plan) return;

    Alert.alert(
      `Switch to ${newPlan}`,
      "This is a demo subscription change. No payment will be collected.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Confirm",
          onPress: () => {
            const success = changePlan(newPlan);

            if (!success) {
              Alert.alert(
                "Unable to change plan",
                "Your saved credentials do not meet the selected plan restrictions."
              );
              return;
            }

            Alert.alert(
              "Plan updated",
              `You are now using the ${newPlan} plan.`
            );
          },
        },
      ]
    );
  };

  const formatLimit = (
    count: number,
    limit: number
  ) => {
    return limit === Infinity
      ? `${count} / Unlimited`
      : `${count} / ${limit}`;
  };

  const passwordProgress =
    planConfig.passwordLimit === Infinity
      ? 0
      : Math.min(
          passwords.length /
            planConfig.passwordLimit,
          1
        );

  const cardProgress =
    planConfig.cardLimit === Infinity ||
    planConfig.cardLimit === 0
      ? 0
      : Math.min(
          cards.length / planConfig.cardLimit,
          1
        );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      {/* Top navigation */}

      <View style={styles.topbar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityLabel="Go back"
        >
          <ArrowLeft
            size={24}
            color={COLORS.primary}
          />
        </Pressable>

        <Text style={styles.topbarTitle}>
          Plans
        </Text>

        <Crown
          size={22}
          color={COLORS.gold}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>
          YOUR MEMBERSHIP
        </Text>

        <Text style={styles.heading}>
          Choose your plan.
        </Text>

        <Text style={styles.subtitle}>
          A private vault that grows with you.
        </Text>

        {/* Current subscription */}

        <View style={styles.currentCard}>
          <Text style={styles.currentLabel}>
            CURRENT SUBSCRIPTION
          </Text>

          <View style={styles.currentHeader}>
            <CurrentIcon
              size={30}
              color="#d8c394"
            />

            <Text style={styles.currentTitle}>
              {plan} Plan
            </Text>
          </View>

          <View style={styles.currentDivider} />

          {/* Password usage */}

          <Text style={styles.currentLabel}>
            PASSWORD STORAGE
          </Text>

          <Text style={styles.usageText}>
            {formatLimit(
              passwords.length,
              planConfig.passwordLimit
            )}
          </Text>

          {planConfig.passwordLimit !== Infinity && (
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${passwordProgress * 100}%`,
                  },
                ]}
              />
            </View>
          )}

          {/* Card usage */}

          <Text
            style={[
              styles.currentLabel,
              { marginTop: 18 },
            ]}
          >
            CARD STORAGE
          </Text>

          {!planConfig.cardsAllowed ? (
            <View style={styles.lockedRow}>
              <Lock
                size={16}
                color="#d8c394"
              />

              <Text style={styles.lockedText}>
                Not available on Free
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.usageText}>
                {formatLimit(
                  cards.length,
                  planConfig.cardLimit
                )}
              </Text>

              {planConfig.cardLimit !== Infinity && (
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${cardProgress * 100}%`,
                      },
                    ]}
                  />
                </View>
              )}
            </>
          )}

          <View style={styles.currentDivider} />

          <Text style={styles.currentLabel}>
            {plan === "Free"
              ? "FREE MEMBERSHIP"
              : "DEMO SUBSCRIPTION"}
          </Text>
        </View>

        <Text style={styles.sectionHeading}>
          Available plans
        </Text>

        {/* Plan cards */}

        {planNames.map((name) => {
          const config = PLANS[name];
          const Icon = planIcons[name];
          const isCurrent = plan === name;
          const isPlus = name === "Plus";

          return (
            <View
              key={name}
              style={[
                styles.planCard,
                name === "Pro" &&
                  styles.proCard,
                isPlus &&
                  styles.plusCard,
              ]}
            >
              <View style={styles.planHeader}>
                <Icon
                  size={26}
                  color={COLORS.gold}
                />

                <Text
                  style={[
                    styles.planTitle,
                    isPlus && styles.lightText,
                  ]}
                >
                  {name}
                </Text>

                {isCurrent && (
                  <View style={styles.currentBadge}>
                    <Text style={styles.badgeText}>
                      Current
                    </Text>
                  </View>
                )}
              </View>

              <Text
                style={[
                  styles.planDescription,
                  isPlus &&
                    styles.lightDescription,
                ]}
              >
                {config.description}
              </Text>

              {name === "Free" ? (
                <Text style={styles.price}>
                  ₹0
                </Text>
              ) : (
                <Text
                  style={[
                    styles.priceNote,
                    isPlus &&
                      styles.lightDescription,
                  ]}
                >
                  Pricing coming soon
                </Text>
              )}

              <View
                style={[
                  styles.divider,
                  isPlus &&
                    styles.darkDivider,
                ]}
              />

              {config.features.map(
                (feature) => (
                  <View
                    key={feature}
                    style={styles.featureRow}
                  >
                    <Check
                      size={17}
                      color={COLORS.gold}
                    />

                    <Text
                      style={[
                        styles.featureText,
                        isPlus &&
                          styles.lightText,
                      ]}
                    >
                      {feature}
                    </Text>
                  </View>
                )
              )}

              <Pressable
                disabled={isCurrent}
                onPress={() =>
                  handleChangePlan(name)
                }
                accessibilityRole="button"
                style={[
                  styles.planButton,
                  isPlus &&
                    styles.plusButton,
                  isCurrent &&
                    styles.disabledButton,
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    isCurrent &&
                      styles.disabledText,
                  ]}
                >
                  {isCurrent
                    ? "Current Plan"
                    : name === "Free"
                    ? "Switch to Free"
                    : `Choose ${name}`}
                </Text>
              </Pressable>
            </View>
          );
        })}

        {/* Footer */}

        <View style={styles.footer}>
          <ShieldCheck
            size={18}
            color={COLORS.gold}
          />

          <Text style={styles.footerText}>
            All plans will include essential security
            features. Subscriptions are currently
            for demonstration only.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  topbar: {
    minHeight: 60,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 14,
  },

  topbarTitle: {
    flex: 1,
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: COLORS.primary,
  },

  content: {
    padding: 18,
    paddingBottom: 35,
  },

  eyebrow: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    letterSpacing: 1.7,
    color: COLORS.gold,
    marginBottom: 7,
  },

  heading: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 30,
    color: COLORS.primary,
  },

  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: 6,
  },

  currentCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 20,
    marginTop: 24,
  },

  currentLabel: {
    fontFamily: "DMSans_700Bold",
    fontSize: 10,
    letterSpacing: 1.2,
    color: "#d8c394",
  },

  currentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },

  currentTitle: {
    fontFamily: "PlayfairDisplay_400Regular",
    color: "#faf8f3",
    fontSize: 28,
  },

  currentDivider: {
    height: 1,
    backgroundColor: "#536448",
    marginVertical: 18,
  },

  usageText: {
    color: "#faf8f3",
    fontFamily: "DMSans_600SemiBold",
    fontSize: 18,
    marginVertical: 8,
  },

  progressTrack: {
    height: 6,
    borderRadius: 4,
    backgroundColor: "#536448",
    overflow: "hidden",
  },

  progressFill: {
    height: 6,
    backgroundColor: COLORS.gold,
    borderRadius: 4,
  },

  lockedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },

  lockedText: {
    fontFamily: "DMSans_400Regular",
    color: "#faf8f3",
    fontSize: 13,
  },

  sectionHeading: {
    fontFamily: "PlayfairDisplay_400Regular",
    fontSize: 24,
    color: COLORS.primary,
    marginTop: 28,
    marginBottom: 16,
  },

  planCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
  },

  proCard: {
    borderColor: COLORS.gold,
  },

  plusCard: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  planTitle: {
    flex: 1,
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 25,
    color: COLORS.primary,
  },

  currentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#e8e3d6",
    borderRadius: 6,
  },

  badgeText: {
    color: COLORS.primary,
    fontFamily: "DMSans_600SemiBold",
    fontSize: 10,
  },

  planDescription: {
    fontFamily: "DMSans_400Regular",
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 8,
  },

  price: {
    color: COLORS.primary,
    fontFamily: "PlayfairDisplay_600SemiBold",
    fontSize: 30,
    marginTop: 12,
  },

  priceNote: {
    fontFamily: "DMSans_500Medium",
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 12,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },

  darkDivider: {
    backgroundColor: "#536448",
  },

  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 13,
  },

  featureText: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: COLORS.primary,
    lineHeight: 20,
  },

  lightText: {
    color: "#faf8f3",
  },

  lightDescription: {
    color: "#d8c394",
  },

  planButton: {
    minHeight: 45,
    backgroundColor: COLORS.button,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  plusButton: {
    backgroundColor: COLORS.gold,
  },

  disabledButton: {
    backgroundColor: "#e8e3d6",
  },

  buttonText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: COLORS.buttonText,
  },

  disabledText: {
    color: COLORS.primary,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 8,
  },

  footerText: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.muted,
  },
});
