import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Image as ImageIcon,
  Download,
  Wand2,
  Lock,
  Copy,
  Check,
  Maximize2,
  RefreshCw,
  Camera,
  Zap,
  Box,
  Feather,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { AspectRatio, StyleOption, GeneratedImageRecord, UserSubscription } from '../types';
import { ASPECT_RATIOS, STYLE_OPTIONS, PROMPT_SUGGESTIONS } from '../data/presets';

interface ImageGeneratorProps {
  subscription: UserSubscription;
  onOpenPaywall: () => void;
  onImageGenerated: (record: GeneratedImageRecord) => void;
  onSendToEnhancer: (imageUrl: string) => void;
}

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({
  subscription,
  onOpenPaywall,
  onImageGenerated,
  onSendToEnhancer,
}) => {
  const isActiveSubscriber = subscription.status === 'active';
  const freeGenerationsRemaining = subscription.dailyQuota?.generationsRemaining ?? 1;
  const canGenerate = isActiveSubscriber || freeGenerationsRemaining > 0;

  const [prompt, setPrompt] = useState('');
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('1:1');
  const [selectedStyle, setSelectedStyle] = useState<StyleOption>(STYLE_OPTIONS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [currentResult, setCurrentResult] = useState<GeneratedImageRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Quick icon lookup helper for styles
  const getStyleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Camera': return Camera;
      case 'Zap': return Zap;
      case 'Box': return Box;
      case 'Sparkles': return Sparkles;
      case 'Feather': return Feather;
      default: return Layers;
    }
  };

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancingPrompt(true);
    try {
      const res = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.enhancedPrompt) {
        setPrompt(data.enhancedPrompt);
      }
    } catch (e) {
      console.error('Erro ao otimizar prompt:', e);
    } finally {
      setIsEnhancingPrompt(false);
    }
  };

  const handleGenerate = async () => {
    // Check if subscription active OR free daily generation available
    if (!canGenerate) {
      onOpenPaywall();
      return;
    }

    if (!prompt.trim()) {
      setErrorMsg('Por favor, digite uma descrição para a imagem.');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);
    setGenerationStep('Interpretando prompt e estilo visual...');

    try {
      setTimeout(() => setGenerationStep('Invocando Nuvora AI (Gemini 3.1 Flash Image)...'), 1000);
      setTimeout(() => setGenerationStep('Renderizando texturas e iluminação...'), 2500);

      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          aspectRatio: selectedRatio,
          styleSuffix: selectedStyle.promptSuffix,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.paywall) {
          onOpenPaywall();
          throw new Error(data.error || 'Limite grátis atingido. Assinatura necessária.');
        }
        throw new Error(data.error || 'Falha ao gerar imagem');
      }

      // Update dailyQuota in subscription if returned
      if (data.dailyQuota && subscription) {
        subscription.dailyQuota = data.dailyQuota;
      }

      const newRecord: GeneratedImageRecord = {
        id: 'gen_' + Date.now(),
        imageUrl: data.imageUrl,
        prompt: prompt,
        style: selectedStyle.name,
        aspectRatio: selectedRatio,
        type: 'generation',
        createdAt: new Date().toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setCurrentResult(newRecord);
      onImageGenerated(newRecord);
    } catch (err: any) {
      console.error('Erro na geração:', err);
      setErrorMsg(err.message || 'Ocorreu um erro ao gerar a imagem.');
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const handleCopyPrompt = () => {
    if (!currentResult) return;
    navigator.clipboard.writeText(currentResult.prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Gatekeeper / Free Tier Status Header */}
      {!isActiveSubscriber && (
        <div className="p-4 rounded-2xl border border-violet-500/30 bg-gradient-to-r from-violet-950/40 via-zinc-900 to-indigo-950/40 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${freeGenerationsRemaining > 0 ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-rose-500/20 text-rose-300 border-rose-500/30'}`}>
              {freeGenerationsRemaining > 0 ? <Zap className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                {freeGenerationsRemaining > 0 ? (
                  <>⚡ Plano Gratuito: 1 Geração Diária Liberada</>
                ) : (
                  <>🔒 Cota Gratuita de Hoje Utilizada (1/1)</>
                )}
              </h3>
              <p className="text-xs text-zinc-400">
                {freeGenerationsRemaining > 0 ? (
                  <>Você possui <strong className="text-amber-300 font-semibold">1 geração de imagem gratuita hoje</strong>. Assine o <strong className="text-violet-300">Nuvora Pro (R$ 69,90/mês)</strong> para ilimitado.</>
                ) : (
                  <>Sua geração gratuita de hoje foi consumida. Renova amanhã ou assine o <strong className="text-violet-300">Nuvora Pro</strong> para gerar sem limites agora.</>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onOpenPaywall}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs font-bold shadow-lg shadow-violet-600/30 hover:scale-[1.02] transition-all cursor-pointer whitespace-nowrap"
          >
            Assinar Pro por R$ 69,90/mês
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Controls & Input (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Prompt Section */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-violet-400" /> Descrição da Imagem (Prompt)
              </label>

              <button
                onClick={handleEnhancePrompt}
                disabled={!prompt.trim() || isEnhancingPrompt}
                className="flex items-center gap-1.5 text-xs font-medium text-violet-400 hover:text-violet-300 disabled:opacity-40 transition-colors cursor-pointer"
                title="Usar Gemini AI para expandir o prompt com detalhes de iluminação e textura"
              >
                {isEnhancingPrompt ? (
                  <div className="w-3 h-3 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Wand2 className="w-3.5 h-3.5" />
                )}
                <span>Otimizar Prompt com IA</span>
              </button>
            </div>

            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isGenerating}
                placeholder={
                  canGenerate
                    ? 'Descreva o que deseja visualizar ex: "Logotipo vetorial moderno para um grupo de pesquisa acadêmico GPEMT com circuito e lâmpada em fundo branco..."'
                    : '🔒 Limite diário grátis atingido. Assine o Nuvora Pro para gerar imagens ilimitadas!'
                }
                rows={4}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/90 p-4 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all resize-none disabled:opacity-60 disabled:cursor-not-allowed"
              />
            </div>

            {/* Suggestions Chips */}
            <div>
              <p className="text-[11px] text-zinc-500 mb-2">Sugestões rápidas de prompt:</p>
              <div className="flex flex-wrap gap-1.5">
                {PROMPT_SUGGESTIONS.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (!canGenerate) {
                        onOpenPaywall();
                      } else {
                        setPrompt(sug);
                      }
                    }}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer truncate max-w-[280px]"
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Aspect Ratio Selector */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3 shadow-xl">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
              Proporção da Imagem (Aspect Ratio)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {ASPECT_RATIOS.map((item) => {
                const isSelected = selectedRatio === item.value;
                return (
                  <button
                    key={item.value}
                    onClick={() => setSelectedRatio(item.value)}
                    disabled={!isActiveSubscriber || isGenerating}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'border-violet-500 bg-violet-500/10 text-white shadow-md shadow-violet-950/40'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                    } disabled:opacity-50`}
                  >
                    <span className="text-xs font-bold">{item.value}</span>
                    <span className="text-[10px] text-zinc-500 mt-0.5">{item.ratioText}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Style Presets */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3 shadow-xl">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">
              Estilo Visual & Atmosfera
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {STYLE_OPTIONS.map((style) => {
                const isSelected = selectedStyle.id === style.id;
                const StyleIcon = getStyleIcon(style.iconName);
                return (
                  <button
                    key={style.id}
                    onClick={() => setSelectedStyle(style)}
                    disabled={isGenerating}
                    className={`relative overflow-hidden p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-24 ${
                      isSelected
                        ? 'border-violet-500 bg-gradient-to-br from-violet-900/40 to-zinc-900 text-white shadow-md shadow-violet-950/40'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                    } disabled:opacity-50`}
                  >
                    <div className="flex items-center justify-between">
                      <StyleIcon className={`w-4 h-4 ${isSelected ? 'text-violet-400' : 'text-zinc-500'}`} />
                      {isSelected && <span className="w-2 h-2 rounded-full bg-violet-400" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{style.name}</p>
                      <p className="text-[10px] text-zinc-400 line-clamp-1">{style.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="text-rose-400 font-bold ml-2">
                ✕
              </button>
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`w-full relative group overflow-hidden rounded-xl p-4 font-bold text-sm text-white shadow-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
              canGenerate
                ? 'bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 shadow-violet-600/30 hover:shadow-violet-600/50 hover:scale-[1.005]'
                : 'bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white'
            } disabled:opacity-60`}
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Renderizando com Nuvora AI...</span>
              </>
            ) : isActiveSubscriber ? (
              <>
                <Sparkles className="w-4 h-4 text-violet-300" />
                <span>Gerar Imagem com IA (Ilimitado Pro)</span>
              </>
            ) : canGenerate ? (
              <>
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Gerar 1 Imagem Gratuita Hoje (1/1 Crédito)</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-rose-400" />
                <span>Limite Grátis Atingido — Assinar Nuvora Pro (R$ 69,90/mês)</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Interactive Preview Display (5 cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-xl min-h-[500px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-cyan-400" /> Resultado Visual
              </span>
              {currentResult && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-mono">
                  {currentResult.aspectRatio} • {currentResult.style}
                </span>
              )}
            </div>

            {/* Display Area */}
            <div className="relative flex-1 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex items-center justify-center p-2 min-h-[360px]">
              {isGenerating ? (
                <div className="text-center p-6 space-y-4">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
                    <div className="absolute inset-2 rounded-full border-2 border-cyan-500/20 border-b-cyan-400 animate-spin" />
                    <Sparkles className="w-6 h-6 text-violet-400 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Nuvora AI Processando</p>
                    <p className="text-xs text-zinc-400 mt-1">{generationStep}</p>
                  </div>
                </div>
              ) : currentResult ? (
                <div className="relative w-full h-full flex flex-col items-center justify-center group">
                  <img
                    src={currentResult.imageUrl}
                    alt={currentResult.prompt}
                    referrerPolicy="no-referrer"
                    className="max-h-[420px] w-auto object-contain rounded-lg shadow-2xl transition-transform duration-300 group-hover:scale-[1.01]"
                  />
                </div>
              ) : (
                <div className="text-center p-8 space-y-3 text-zinc-500">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-800/60 border border-zinc-700/60 flex items-center justify-center mx-auto text-zinc-400">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-zinc-400">Nenhuma imagem gerada nesta sessão.</p>
                  <p className="text-[11px] text-zinc-600 max-w-xs mx-auto">
                    Digite uma descrição à esquerda e clique em Gerar para criar sua primeira obra.
                  </p>
                </div>
              )}
            </div>

            {/* Preview Actions */}
            {currentResult && !isGenerating && (
              <div className="space-y-3 pt-2">
                <div className="p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                  <p className="text-[11px] text-zinc-400 font-medium line-clamp-2">
                    "{currentResult.prompt}"
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={currentResult.imageUrl}
                    download={`nuvora_${currentResult.id}.png`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-violet-400" />
                    <span>Baixar 8K</span>
                  </a>

                  <button
                    onClick={() => onSendToEnhancer(currentResult.imageUrl)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-violet-600/30 to-cyan-600/30 border border-violet-500/40 hover:border-violet-400 text-cyan-200 text-xs font-semibold transition-all cursor-pointer"
                    title="Enviar esta imagem diretamente para o Modo Melhoria"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Modo Melhoria</span>
                  </button>

                  <button
                    onClick={handleCopyPrompt}
                    className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer"
                    title="Copiar prompt"
                  >
                    {copiedPrompt ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
