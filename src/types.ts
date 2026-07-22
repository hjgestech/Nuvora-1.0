export type SubscriptionStatus = 'active' | 'inactive' | 'past_due' | 'canceled';

export interface DailyQuota {
  date: string;
  generationsLimit: number;
  generationsUsed: number;
  generationsRemaining: number;
  enhancementsLimit: number;
  enhancementsUsed: number;
  enhancementsRemaining: number;
}

export interface UserSubscription {
  status: SubscriptionStatus;
  planName: string;
  priceFormatted: string; // e.g. "R$ 69,90/mês"
  currentPeriodEnd?: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  dailyQuota?: DailyQuota;
}

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export interface StyleOption {
  id: string;
  name: string;
  description: string;
  promptSuffix: string;
  previewGradient: string;
  iconName: string;
}

export interface EnhancementOption {
  id: string;
  name: string;
  description: string;
  defaultPrompt: string;
  badge: string;
}

export interface GeneratedImageRecord {
  id: string;
  imageUrl: string;
  originalImageUrl?: string;
  prompt: string;
  style?: string;
  aspectRatio: AspectRatio;
  type: 'generation' | 'enhancement';
  createdAt: string;
  enhancementPreset?: string;
}

export interface StripeCheckoutResponse {
  url?: string;
  sessionId?: string;
  simulated?: boolean;
  message?: string;
  error?: string;
}
