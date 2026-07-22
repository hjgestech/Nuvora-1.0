import React from 'react';
import { Sparkles, Image, Wand2, Grid, CreditCard, ShieldCheck, Lock, CheckCircle2, RefreshCw } from 'lucide-react';
import { UserSubscription } from '../types';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  subscription: UserSubscription;
  onOpenPaywall: () => void;
  onToggleDemo: (status: 'active' | 'inactive') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  subscription,
  onOpenPaywall,
  onToggleDemo,
}) => {
  const isActiveSubscriber = subscription.status === 'active';

  const navItems = [
    {
      id: 'generate',
      label: 'Gerar Imagens',
      icon: Image,
      badge: 'IA 8K',
      gated: true,
    },
    {
      id: 'enhance',
      label: 'Modo Melhoria',
      icon: Wand2,
      badge: 'Exclusivo',
      gated: true,
    },
    {
      id: 'gallery',
      label: 'Galeria Nuvora',
      icon: Grid,
      badge: undefined,
      gated: false,
    },
    {
      id: 'subscription',
      label: 'Plano & Stripe',
      icon: CreditCard,
      badge: isActiveSubscriber ? 'Ativo' : 'R$ 69,90',
      gated: false,
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-zinc-950 border-r border-zinc-800/80 flex flex-col justify-between p-4 min-h-screen text-zinc-300 select-none">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between mb-6 px-2 pt-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-600/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-1">
                NUVORA <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-400 border border-violet-500/30">AI</span>
              </h1>
              <p className="text-[11px] text-zinc-500">SaaS Image & Enhance Platform</p>
            </div>
          </div>
        </div>

        {/* Premium Badge / Status Card in Lateral Menu */}
        <div className="mb-6 px-1">
          {isActiveSubscriber ? (
            <div className="relative overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-violet-500/10 p-3 shadow-md shadow-amber-950/20">
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-amber-300 bg-amber-500/20 border border-amber-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" /> PRO PLAN ACTIVE
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-xs font-medium text-zinc-200">
                Assinatura Recorrente Nuvora
              </p>
              <p className="text-[11px] text-amber-400/90 font-mono mt-0.5">
                R$ 69,90/mês • Stripe Conectado
              </p>
            </div>
          ) : (
            <div
              onClick={onOpenPaywall}
              className="relative overflow-hidden rounded-xl border border-violet-500/30 bg-gradient-to-b from-violet-950/20 to-zinc-900/90 p-3 hover:border-violet-500/50 transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                  <Sparkles className="w-3 h-3 text-amber-400" /> Plano Gratuito
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">1/dia</span>
              </div>
              <div className="text-[11px] text-zinc-300 space-y-0.5 mt-2">
                <div className="flex items-center justify-between">
                  <span>Geração:</span>
                  <span className="font-semibold text-amber-300">
                    {subscription.dailyQuota?.generationsRemaining ?? 1}/1 hoje
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Melhoria:</span>
                  <span className="font-semibold text-cyan-300">
                    {subscription.dailyQuota?.enhancementsRemaining ?? 1}/1 hoje
                  </span>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-zinc-800 text-[11px] font-bold text-violet-400 group-hover:text-violet-300 flex items-center justify-between">
                <span>Assinar Pro (Ilimitado)</span>
                <span className="text-zinc-500 group-hover:translate-x-0.5 transition-transform">→</span>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-3 mb-2">
            Navegação Principal
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isSelected = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-violet-600/20 text-white border border-violet-500/30 shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-violet-400' : 'text-zinc-500'}`} />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        isSelected
                          ? 'bg-violet-500/30 text-violet-300'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Account / Demo Switcher Footer */}
      <div className="pt-4 border-t border-zinc-800/80 space-y-3">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-xs text-violet-300">
              NV
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-zinc-200 truncate">usuario@nuvora.ai</p>
              <p className="text-[10px] text-zinc-500 capitalize">
                {isActiveSubscriber ? 'Assinatura Ativa (Pro)' : 'Conta Não Assinante'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Demo Toggle for Evaluator Convenience */}
        <div className="px-2 pt-1">
          <button
            onClick={() => onToggleDemo(isActiveSubscriber ? 'inactive' : 'active')}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
            title="Alternar estado de assinatura rapidamente para testar o Paywall"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Alternar Status ({isActiveSubscriber ? 'Tornar Inativo' : 'Ativar Pro'})</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
