import bcrypt from "bcryptjs";
import { db } from "./db.ts";
import { billSubscription } from "../utils/updateNextBlillingDate.ts";

// Creates a demo account with some subscriptions. Running it again
// removes the demo account first, so it always starts from the same data.
// Run with: npm run seed

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "Password123";

// Date `days` from today as YYYY-MM-DD, so the seed stays current.
const daysFromToday = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const subscriptions = [
  { title: "Netflix", category: "Entertainment", price: 49, currency: "pln", billingCycle: "monthly", nextBillingDate: daysFromToday(-75) },
  { title: "Spotify", category: "Entertainment", price: 23.99, currency: "pln", billingCycle: "monthly", nextBillingDate: daysFromToday(-40) },
  { title: "YouTube", category: "Entertainment", price: 13.99, currency: "usd", billingCycle: "monthly", nextBillingDate: daysFromToday(12) },
  { title: "GitHub", category: "Software", price: 4, currency: "usd", billingCycle: "monthly", nextBillingDate: daysFromToday(-20) },
  { title: "Adobe", category: "Software", price: 239.88, currency: "usd", billingCycle: "yearly", nextBillingDate: daysFromToday(140) },
  { title: "Xbox", category: "Gaming", price: 64.99, currency: "pln", billingCycle: "monthly", nextBillingDate: daysFromToday(5) },
  { title: "Steam", category: "Gaming", price: 10, currency: "usd", billingCycle: "custom", customBillingInterval: 3, customBillingIntervalUnit: "month", nextBillingDate: daysFromToday(30) },
  { title: "Notion", category: "Productivity", price: 10, currency: "usd", billingCycle: "monthly", nextBillingDate: daysFromToday(-10) },
  { title: "Duolingo", category: "Education", price: 0, currency: "pln", billingCycle: "monthly", isFreeTrial: true, nextBillingDate: daysFromToday(7) },
  { title: "Coursera", category: "Education", price: 199, currency: "pln", billingCycle: "yearly", isActive: false, nextBillingDate: daysFromToday(90) },
  { title: "Strava", category: "Health & Fitness", price: 9.99, currency: "usd", billingCycle: "custom", customBillingInterval: 2, customBillingIntervalUnit: "week", nextBillingDate: daysFromToday(-30) },
  { title: "Gym", category: "Health & Fitness", price: 35, currency: "pln", billingCycle: "weekly", showImage: false, nextBillingDate: daysFromToday(-14) },
  { title: "Revolut", category: "Finance", price: 34.99, currency: "pln", billingCycle: "monthly", nextBillingDate: daysFromToday(20) },
] as const;

const existingUser = await db.orm.public.User.where({ email: DEMO_EMAIL }).first();

if (existingUser) {
  const userId = existingUser.id;
  await db.transaction(async (tx) => {
    await tx.orm.public.RefreshToken.where({ userId }).deleteAll();
    await tx.orm.public.UserPreferences.where({ userId }).deleteAll();
    await tx.orm.public.SubscriptionsHistory.where({ userId }).deleteAll();
    await tx.orm.public.Subscription.where({ userId }).deleteAll();
    await tx.orm.public.Notification.where({ userId }).deleteAll();
    await tx.orm.public.User.where({ id: userId }).delete();
  });
}

const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

const user = await db.orm.public.User.create({
  name: "Demo",
  email: DEMO_EMAIL,
  passwordHash,
});

await db.orm.public.UserPreferences.create({
  userId: user.id,
  currency: "pln",
  timezone: "Europe/Warsaw",
  monthlyBudget: 400,
});

await db.orm.public.Notification.create({
  userId: user.id,
  message:
    "Welcome to SubRiver! Add your first subscription to start tracking your spending.",
  link: "/subscriptions",
});

for (const subscription of subscriptions) {
  const created = await db.orm.public.Subscription.create({
    userId: user.id,
    showImage: true,
    isFreeTrial: false,
    isActive: true,
    customBillingInterval: null,
    customBillingIntervalUnit: null,
    ...subscription,
  });

  // Past billing dates are saved to the history, like when adding one in the app.
  await billSubscription(created);
}

console.log(
  `Seeded ${subscriptions.length} subscriptions. Log in with ${DEMO_EMAIL} / ${DEMO_PASSWORD}`,
);
process.exit(0);
