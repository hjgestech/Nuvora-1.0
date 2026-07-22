import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Check, Lock, Zap, ShieldCheck, ArrowRight, CreditCard } from 'lucide-react';
import { UserSubscription } from '../types';

interface PaywallModalProps {
  isOpen: boolean;
  onClose?: () => void;
  subscription: UserSubscription;
  onSubscribe: () => Promise<void>;
  onToggleDemo: (status: 'active' | 'inactive') => Promise<void>;
  isSubscribing: boolean;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onSubscribe,
  onToggleDemo,
  isSubscribing,
}) => {
  const [showSandboxOptions, setShowSandboxOptions] = useState(false);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-violet-500/30 bg-zinc-950/95 p-6 md:p-8 shadow-2xl shadow-violet-950/50 text-zinc-100"
        >
          {/* Close button if onClose provided */}
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer z-10"
              title="Fechar"
            >
              ✕
            </button>
          )}

          {/* Subtle Ambient Light Glows */}
          <div className="absolute -top-24 -left-24 w-60 h-60 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-60 h-60 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

          {/* Header Badge */}
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <Sparkles className="w-3.5 h-3.5" /> Nuvora Pro SaaS
            </span>
          </div>

          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">
              Desbloqueie a Nuvora AI
            </h2>
            <p className="text-sm text-zinc-400 max-w-md mx-auto">
              Aproveite o <span className="text-amber-300 font-medium">Plano Gratuito</span> com 1 geração e 1 melhoria por dia, ou assine o <span className="text-violet-300 font-medium">Nuvora Pro</span> para uso ilimitado.
            </p>
          </div>

          {/* Pricing Box */}
          <div className="relative rounded-xl border border-violet-500/30 bg-gradient-to-b from-violet-950/30 to-zinc-900/60 p-5 mb-6 text-center">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-[10px] font-bold text-white uppercase tracking-wider shadow-md">
              Oferta Recorrente
            </div>
            <div className="flex items-baseline justify-center gap-1.5 mt-1">
              <span className="text-3xl md:text-4xl font-extrabold text-white">R$ 69,90</span>
              <span className="text-sm text-zinc-400 font-medium">/ mês</span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">Cancele quando quiser diretamente no portal Stripe</p>
          </div>

          {/* Feature List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6 text-xs md:text-sm">
            <div className="flex items-start gap-2.5">
              <div className="p-1 rounded bg-violet-500/20 text-violet-400 mt-0.5">
                <Check className="w-3.5 h-3.5" />
              </div>
              <span className="text-zinc-300"><strong className="text-white">Geração Ilimitada:</strong> Text-to-Image com modelos avançados</span>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="p-1 rounded bg-cyan-500/20 text-cyan-400 mt-0.5">
                <Check className="w-3.5 h-3.5" />
              </div>
              <span className="text-zinc-300"><strong className="text-white">Modo Melhoria:</strong> Up-scale, nitidez e reiluminação</span>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="p-1 rounded bg-violet-500/20 text-violet-400 mt-0.5">
                <Check className="w-3.5 h-3.5" />
              </div>
              <span className="text-zinc-300"><strong className="text-white">Múltiplos Formatos:</strong> 1:1, 16:9, 9:16, 4:3, 3:4</span>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="p-1 rounded bg-cyan-500/20 text-cyan-400 mt-0.5">
                <Check className="w-3.5 h-3.5" />
              </div>
              <span className="text-zinc-300"><strong className="text-white">Selo Pro Exclusivo:</strong> Badge no menu e suporte rápido</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={onSubscribe}
              disabled={isSubscribing}
              className="w-full relative group overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 p-3.5 font-semibold text-white shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubscribing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Conectando ao Stripe Checkout...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5" />
                  <span>Assinar Agora por R$ 69,90/mês</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Continuar no Plano Gratuito (1 gen + 1 melhoria/dia)</span>
              </button>
            )}

            {/* Demo Unlock Toggle for Evaluation */}
            <div className="pt-2 border-t border-zinc-800 text-center">
              <button
                type="button"
                onClick={() => setShowSandboxOptions(!showSandboxOptions)}
                className="text-xs text-zinc-500 hover:text-zinc-400 underline cursor-pointer"
              >
                {showSandboxOptions ? 'Ocultar opções de teste sandbox' : '⚙️ Opções de Teste / Sandbox (Simular Ativação)'}
              </button>

              {showSandboxOptions && (
                <div className="mt-3 p-3 rounded-lg bg-zinc-900/80 border border-zinc-800 text-left space-y-2 text-xs">
                  <p className="text-zinc-400 font-medium">Modo de Avaliação Rápida:</p>
                  <p className="text-zinc-500">Você pode alternar o estado do usuário para testar a aplicação com ou sem a trava da assinatura.</p>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => onToggleDemo('active')}
                      className="flex-1 py-1.5 px-3 rounded bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30 font-medium cursor-pointer text-center"
                    >
                      ⚡ Simular Assinante Ativo
                    </button>
                    <button
                      onClick={() => onToggleDemo('inactive')}
                      className="flex-1 py-1.5 px-3 rounded bg-rose-600/20 text-rose-400 border border-rose-500/30 hover:bg-rose-600/30 font-medium cursor-pointer text-center"
                    >
                      🔒 Simular Não Assinante
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
