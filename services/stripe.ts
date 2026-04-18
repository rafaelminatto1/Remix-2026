import { addDoc, collection, getDocs, onSnapshot, query, where } from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import { db } from "@/lib/firebase";

const functions = getFunctions(undefined, "southamerica-east1");

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface StripePrice {
  id: string;
  active: boolean;
  currency: string;
  unit_amount: number | null;
  type: "one_time" | "recurring";
  recurring?: {
    interval: "day" | "week" | "month" | "year";
    interval_count: number;
  };
  description?: string;
  metadata?: Record<string, string>;
}

export interface StripeProduct {
  id: string;
  active: boolean;
  name: string;
  description?: string;
  images?: string[];
  metadata?: Record<string, string>;
  prices?: StripePrice[];
}

export interface StripeSubscription {
  id: string;
  status:
    | "active"
    | "canceled"
    | "incomplete"
    | "incomplete_expired"
    | "past_due"
    | "trialing"
    | "unpaid";
  role?: string;
  current_period_start: { seconds: number };
  current_period_end: { seconds: number };
  cancel_at_period_end: boolean;
  price?: {
    id: string;
    unit_amount: number;
    currency: string;
    recurring?: { interval: string };
  };
}

// ─── Produtos e Preços ────────────────────────────────────────────────────────

export async function getActiveProducts(): Promise<StripeProduct[]> {
  const productsRef = collection(db, "products");
  const q = query(productsRef, where("active", "==", true));
  const snap = await getDocs(q);

  const products: StripeProduct[] = [];
  for (const docSnap of snap.docs) {
    const product = { id: docSnap.id, ...docSnap.data() } as StripeProduct;

    // Buscar preços do sub-collection
    const pricesSnap = await getDocs(
      query(collection(db, `products/${docSnap.id}/prices`), where("active", "==", true))
    );
    product.prices = pricesSnap.docs.map((p) => ({
      id: p.id,
      ...p.data(),
    })) as StripePrice[];

    products.push(product);
  }

  return products;
}

// ─── Checkout ─────────────────────────────────────────────────────────────────

export interface CheckoutSessionParams {
  priceId: string;
  userId: string;
  successUrl?: string;
  cancelUrl?: string;
  trialPeriodDays?: number;
  metadata?: Record<string, string>;
}

export async function createCheckoutSession(params: CheckoutSessionParams): Promise<string> {
  const { priceId, userId, successUrl, cancelUrl, trialPeriodDays, metadata } = params;

  const sessionRef = await addDoc(collection(db, `customers/${userId}/checkout_sessions`), {
    price: priceId,
    success_url: successUrl ?? `${window.location.origin}/billing?success=true`,
    cancel_url: cancelUrl ?? `${window.location.origin}/billing?canceled=true`,
    trial_period_days: trialPeriodDays,
    metadata,
    allow_promotion_codes: true,
    tax_rates: [],
  });

  // Aguardar a Cloud Function criar a sessão e retornar a URL
  return new Promise((resolve, reject) => {
    const unsub = onSnapshot(sessionRef, (snap) => {
      const data = snap.data();
      if (data?.error) {
        unsub();
        reject(new Error(data.error.message));
      } else if (data?.url) {
        unsub();
        resolve(data.url as string);
      }
    });

    // Timeout de 15 segundos
    setTimeout(() => {
      unsub();
      reject(new Error("Timeout ao criar sessão de checkout."));
    }, 15000);
  });
}

// ─── Portal do Cliente ────────────────────────────────────────────────────────

export async function openCustomerPortal(returnUrl?: string): Promise<void> {
  const createPortalLink = httpsCallable<{ returnUrl: string; locale?: string }, { url: string }>(
    functions,
    "ext-firestore-stripe-payments-createPortalLink"
  );

  const { data } = await createPortalLink({
    returnUrl: returnUrl ?? `${window.location.origin}/billing`,
    locale: "pt-BR",
  });

  window.location.href = data.url;
}

// ─── Assinaturas Ativas ───────────────────────────────────────────────────────

export function watchSubscriptions(
  userId: string,
  onUpdate: (subscriptions: StripeSubscription[]) => void
): () => void {
  const q = query(
    collection(db, `customers/${userId}/subscriptions`),
    where("status", "in", ["trialing", "active"])
  );

  return onSnapshot(q, (snap) => {
    const subs = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as StripeSubscription[];
    onUpdate(subs);
  });
}

export async function getActiveSubscription(userId: string): Promise<StripeSubscription | null> {
  const q = query(
    collection(db, `customers/${userId}/subscriptions`),
    where("status", "in", ["trialing", "active"])
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as StripeSubscription;
}

// ─── Verificar Acesso por Role ────────────────────────────────────────────────

export async function hasActiveSubscriptionRole(userId: string, role: string): Promise<boolean> {
  const sub = await getActiveSubscription(userId);
  return sub?.role === role;
}
