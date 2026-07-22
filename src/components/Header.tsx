import React from 'react';
import { Sparkles, ShieldCheck, Lock, CreditCard } from 'lucide-react';
import { UserSubscription } from '../types';

interface HeaderProps {
  currentTab: string;
  subscription: UserSubscription;
  onOpenPaywall: () => void;
  onSelectTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  subscription,
  onOpenPaywall,
  onSelectTab,
}) => {
  const isActiveSubscriber = subscription.status === 'active';

  const tabTitles: Record<string, { title: string; subtitle: string }> = {
    generate: {
      title: 'Gerador de Imagens por IA',
      subtitle: 'Transforme descrições em imagens fotorealistas ou artísticas em segundos',
    },
    enhance: {
      title: 'Modo Melhoria (Enhancer)',
      subtitle: 'Faça upload de fotos para restauração, upscaling e otimização de iluminação',
    },
    gallery: {
      title: 'Galeria Nuvora',
      subtitle: 'Histórico e acervo das suas imagens geradas e aprimoradas',
    },
    subscription: {
      title: 'Configurações do Plano Nuvora Pro',
      subtitle: 'Detalhes da sua assinatura recorrente via Stripe (R$ 69,90/mês)',
    },
  };

  const currentInfo = tabTitles[currentTab] || tabTitles.generate;

  return (
    <header className="w-full bg-zinc-950/80 border-b border-zinc-800/80 px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 backdrop-blur-md sticky top-0 z-30">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          {currentInfo.title}
        </h2>
        <p className="text-xs text-zinc-400 mt-0.5">{currentInfo.subtitle}</p>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
        {/* Status Badge */}
        {isActiveSubscriber ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Selo Pro Ativo (R$ 69,90/mês)</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>Modo Gratuito (1 gen + 1 melhoria/dia)</span>
          </div>
        )}

        {/* CTA Button */}
        {!isActiveSubscriber ? (
          <button
            onClick={onOpenPaywall}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-violet-600/30 transition-all cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Assinar (R$ 69,90)</span>
          </button>
        ) : (
          <button
            onClick={() => onSelectTab('subscription')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-xs font-medium transition-all cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5 text-violet-400" />
            <span>Ver Assinatura</span>
          </button>
        )}
      </div>
    </header>
  );
};
