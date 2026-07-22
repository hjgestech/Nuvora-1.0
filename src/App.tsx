import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { PaywallModal } from './components/PaywallModal';
import { ImageGenerator } from './components/ImageGenerator';
import { ImageEnhancer } from './components/ImageEnhancer';
import { Gallery } from './components/Gallery';
import { SubscriptionTab } from './components/SubscriptionTab';
import { UserSubscription, GeneratedImageRecord } from './types';
import { Sparkles, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('generate');

  const [subscription, setSubscription] = useState<UserSubscription>({
    status: 'inactive', // Default is inactive to demonstrate Paywall
    planName: 'Nuvora Pro',
    priceFormatted: 'R$ 69,90/mês',
  });

  const [stripeConfig, setStripeConfig] = useState({
    configured: false,
    apiKeySet: false,
    priceIdSet: false,
    openAiConfigured: false,
  });

  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Enhancer image preload
  const [enhancerPreloadUrl, setEnhancerPreloadUrl] = useState<string | null>(null);

  // Gallery History state
  const [galleryRecords, setGalleryRecords] = useState<GeneratedImageRecord[]>(() => {
    try {
      const saved = localStorage.getItem('nuvora_gallery_v1');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Save gallery to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('nuvora_gallery_v1', JSON.stringify(galleryRecords));
    } catch (e) {
      console.error('Erro ao salvar galeria:', e);
    }
  }, [galleryRecords]);

  // Fetch subscription status on mount & check URL params
  useEffect(() => {
    fetchSubscriptionStatus();

    // Check if returning from Stripe checkout
    const urlParams = new URLSearchParams(window.location.search);
    const subParam = urlParams.get('subscription');
    const sessionId = urlParams.get('session_id');

    if (subParam === 'success' && sessionId) {
      confirmStripeSubscription(sessionId);
    }
  }, []);

  const fetchSubscriptionStatus = async () => {
    try {
      const res = await fetch('/api/subscription/status');
      const data = await res.json();
      if (data.subscription) {
        setSubscription(data.subscription);
      }
      setStripeConfig({
        configured: Boolean(data.stripeConfigured),
        apiKeySet: Boolean(data.stripeApiKeySet),
        priceIdSet: Boolean(data.stripePriceIdSet),
        openAiConfigured: Boolean(data.openAiConfigured),
      });
    } catch (e) {
      console.error('Erro ao buscar status de assinatura:', e);
    }
  };

  const confirmStripeSubscription = async (sessionId: string) => {
    try {
      const res = await fetch('/api/stripe/confirm-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (data.success && data.subscription) {
        setSubscription(data.subscription);
        setSuccessBanner('Assinatura Nuvora Pro (R$ 69,90/mês) confirmada com sucesso! Bem-vindo ao Pro!');
        setIsPaywallOpen(false);
        // Clear query string cleanly
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (e) {
      console.error('Erro ao confirmar assinatura Stripe:', e);
    }
  };

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (data.url) {
        if (data.simulated) {
          // If in simulated environment, fetch updated status and close paywall
          await fetchSubscriptionStatus();
          setIsPaywallOpen(false);
          setSuccessBanner('Assinatura Nuvora Pro ativada no modo de testes Stripe!');
        } else {
          // Real Stripe Checkout redirect
          window.location.href = data.url;
        }
      } else if (data.error) {
        alert(`Erro Stripe: ${data.error}`);
      }
    } catch (e: any) {
      console.error('Erro no checkout Stripe:', e);
      alert('Ocorreu uma falha ao abrir a sessão do Stripe Checkout.');
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleToggleDemo = async (status: 'active' | 'inactive') => {
    try {
      const res = await fetch('/api/subscription/toggle-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.subscription) {
        setSubscription(data.subscription);
        if (data.subscription.status === 'active') {
          setIsPaywallOpen(false);
          setSuccessBanner('Assinatura Nuvora Pro ativada! Acesso liberado.');
        } else {
          setSuccessBanner(null);
        }
      }
    } catch (e) {
      console.error('Erro ao alternar modo demo:', e);
    }
  };

  const handleImageGenerated = (record: GeneratedImageRecord) => {
    setGalleryRecords((prev) => [record, ...prev]);
  };

  const handleSendToEnhancer = (imageUrl: string) => {
    setEnhancerPreloadUrl(imageUrl);
    setCurrentTab('enhance');
  };

  const handleDeleteRecord = (id: string) => {
    setGalleryRecords((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row antialiased selection:bg-violet-500 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        subscription={subscription}
        onOpenPaywall={() => setIsPaywallOpen(true)}
        onToggleDemo={handleToggleDemo}
      />

      {/* Main Content Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          currentTab={currentTab}
          subscription={subscription}
          onOpenPaywall={() => setIsPaywallOpen(true)}
          onSelectTab={setCurrentTab}
        />

        {/* Success Banner if arriving from subscription */}
        {successBanner && (
          <div className="m-4 md:m-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>{successBanner}</span>
            </div>
            <button
              onClick={() => setSuccessBanner(null)}
              className="text-emerald-400 font-bold hover:text-emerald-200 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        <main className="flex-1 pb-12">
          {currentTab === 'generate' && (
            <ImageGenerator
              subscription={subscription}
              onOpenPaywall={() => setIsPaywallOpen(true)}
              onImageGenerated={handleImageGenerated}
              onSendToEnhancer={handleSendToEnhancer}
            />
          )}

          {currentTab === 'enhance' && (
            <ImageEnhancer
              subscription={subscription}
              onOpenPaywall={() => setIsPaywallOpen(true)}
              onImageEnhanced={handleImageGenerated}
              initialImageUrl={enhancerPreloadUrl}
            />
          )}

          {currentTab === 'gallery' && (
            <Gallery
              records={galleryRecords}
              onDeleteRecord={handleDeleteRecord}
              onSendToEnhancer={handleSendToEnhancer}
            />
          )}

          {currentTab === 'subscription' && (
            <SubscriptionTab
              subscription={subscription}
              stripeConfigured={stripeConfig.configured}
              stripeApiKeySet={stripeConfig.apiKeySet}
              stripePriceIdSet={stripeConfig.priceIdSet}
              openAiConfigured={stripeConfig.openAiConfigured}
              onSubscribe={handleSubscribe}
              onToggleDemo={handleToggleDemo}
              isSubscribing={isSubscribing}
            />
          )}
        </main>
      </div>

      {/* Central Paywall Modal */}
      <PaywallModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
        subscription={subscription}
        onSubscribe={handleSubscribe}
        onToggleDemo={handleToggleDemo}
        isSubscribing={isSubscribing}
      />
    </div>
  );
}
