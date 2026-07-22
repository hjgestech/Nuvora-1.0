import React, { useState } from 'react';
import { CreditCard, CheckCircle2, ShieldCheck, Sparkles, RefreshCw, Zap, ExternalLink, Lock } from 'lucide-react';
import { UserSubscription } from '../types';

interface SubscriptionTabProps {
  subscription: UserSubscription;
  stripeConfigured: boolean;
  stripeApiKeySet: boolean;
  stripePriceIdSet: boolean;
  openAiConfigured?: boolean;
  onSubscribe: () => Promise<void>;
  onToggleDemo: (status: 'active' | 'inactive') => Promise<void>;
  isSubscribing: boolean;
}

export const SubscriptionTab: React.FC<SubscriptionTabProps> = ({
  subscription,
  stripeConfigured,
  stripeApiKeySet,
  stripePriceIdSet,
  openAiConfigured = false,
  onSubscribe,
  onToggleDemo,
  isSubscribing,
}) => {
  const isActiveSubscriber = subscription.status === 'active';

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-8">
      {/* Current Plan Overview Card */}
      <div className="relative overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-zinc-950 via-zinc-900 to-violet-950/40 p-6 md:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Assinatura Recorrente SaaS
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">
              Plano Nuvora Pro AI
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Geração ilimitada de imagens e acesso completo ao Modo Melhoria
            </p>
          </div>

          <div className="text-left md:text-right">
            <div className="text-3xl font-black text-white">R$ 69,90</div>
            <p className="text-xs text-zinc-400">cobrado mensalmente no Stripe</p>
          </div>
        </div>

        {/* Status Badge Banner */}
        <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-xl border ${
                isActiveSubscriber
                  ? 'bg-amber-500/20 border-amber-500/30 text-amber-400'
                  : 'bg-rose-500/20 border-rose-500/30 text-rose-400'
              }`}
            >
              {isActiveSubscriber ? <ShieldCheck className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Status Atual no Banco / Stripe</p>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>{isActiveSubscriber ? 'ASSINATURA ATIVA (Selo Pro Habilitado)' : 'NÃO ASSINANTE (Paywall Ativo)'}</span>
              </h3>
            </div>
          </div>

          {!isActiveSubscriber ? (
            <button
              onClick={onSubscribe}
              disabled={isSubscribing}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-bold text-xs shadow-lg shadow-violet-600/30 hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubscribing ? (
                <span>Criando Checkout...</span>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Assinar Agora (R$ 69,90/mês)</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={() => onToggleDemo('inactive')}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              Simular Cancelamento
            </button>
          )}
        </div>

        {/* Included Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/80 space-y-1.5">
            <div className="text-violet-400 font-bold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Geração de Imagens
            </div>
            <p className="text-xs text-zinc-300">Modelos Gemini 3.1 Flash Image com opções de aspecto e otimizador de prompts.</p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/80 space-y-1.5">
            <div className="text-cyan-400 font-bold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Modo Melhoria
            </div>
            <p className="text-xs text-zinc-300">Restauração de nitidez, otimização de cores, estúdio e remoção de ruído.</p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/80 space-y-1.5">
            <div className="text-amber-400 font-bold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Selo Pro Exclusivo
            </div>
            <p className="text-xs text-zinc-300">Destaque visual no menu lateral e acesso prioritário na infraestrutura.</p>
          </div>
        </div>
      </div>

      {/* Stripe Technical Integration Dashboard Card */}
      <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 md:p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-violet-400" />
            <span>Configuração da Integração Stripe</span>
          </h3>
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400">
            Stripe Checkout V3
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 font-medium">OPENAI_API_KEY:</span>
              <span className={`font-bold ${openAiConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
                {openAiConfigured ? '✓ Ativa (DALL-E 3)' : '⚠️ Não encontrada'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500">
              {openAiConfigured
                ? 'Motor OpenAI DALL-E 3 ativado como gerador principal exclusivo.'
                : 'Insira a chave OPENAI_API_KEY no menu de Secrets para usar DALL-E 3.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 font-medium">STRIPE_API_KEY:</span>
              <span className={`font-bold ${stripeApiKeySet ? 'text-emerald-400' : 'text-amber-400'}`}>
                {stripeApiKeySet ? '✓ Configurada' : '⚠️ Não definida (.env.example)'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500">
              Chave secreta para autorizar sessões de checkout no ambiente Stripe.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 font-medium">STRIPE_PRICE_ID:</span>
              <span className={`font-bold ${stripePriceIdSet ? 'text-emerald-400' : 'text-amber-400'}`}>
                {stripePriceIdSet ? '✓ Configurado' : '⚠️ Preço Dinâmico R$ 69,90'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500">
              ID do plano de assinatura recorrente R$ 69,90 cadastrado no Stripe.
            </p>
          </div>
        </div>

        {/* Quick Test Switcher */}
        <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
          <h4 className="text-xs font-bold text-white flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-cyan-400" /> Teste Rápido do Gatekeeper / Paywall
          </h4>
          <p className="text-xs text-zinc-400">
            Utilize os botões abaixo para simular a mudança instantânea do estado do usuário no banco de dados e verificar o comportamento das travas na interface:
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              onClick={() => onToggleDemo('active')}
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer text-center"
            >
              ⚡ Ativar Status "Active" (Liberar Recursos)
            </button>
            <button
              onClick={() => onToggleDemo('inactive')}
              className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer text-center"
            >
              🔒 Ativar Status "Inactive" (Exibir Paywall)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
