import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Wand2,
  Upload,
  Sparkles,
  Lock,
  Download,
  Image as ImageIcon,
  Sliders,
  Check,
  RefreshCw,
  ArrowRight,
  Eye,
  Layers,
  Zap,
} from 'lucide-react';
import { UserSubscription, GeneratedImageRecord, EnhancementOption } from '../types';
import { ENHANCEMENT_PRESETS } from '../data/presets';
import { processImageEnhancement } from '../utils/imageEnhanceEngine';

interface ImageEnhancerProps {
  subscription: UserSubscription;
  onOpenPaywall: () => void;
  onImageEnhanced: (record: GeneratedImageRecord) => void;
  initialImageUrl?: string | null;
}

export const ImageEnhancer: React.FC<ImageEnhancerProps> = ({
  subscription,
  onOpenPaywall,
  onImageEnhanced,
  initialImageUrl,
}) => {
  const isActiveSubscriber = subscription.status === 'active';
  const freeEnhancementsRemaining = subscription.dailyQuota?.enhancementsRemaining ?? 1;
  const canEnhance = isActiveSubscriber || freeEnhancementsRemaining > 0;

  const [sourceImage, setSourceImage] = useState<string | null>(initialImageUrl || null);
  const [selectedPreset, setSelectedPreset] = useState<EnhancementOption>(ENHANCEMENT_PRESETS[0]);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancedRecord, setEnhancedRecord] = useState<GeneratedImageRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canEnhance) {
      onOpenPaywall();
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Por favor, selecione um arquivo de imagem válido (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setSourceImage(event.target?.result as string);
      setEnhancedRecord(null);
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleEnhance = async () => {
    if (!canEnhance) {
      onOpenPaywall();
      return;
    }

    if (!sourceImage) {
      setErrorMsg('Por favor, faça upload de uma imagem original para aplicar a melhoria.');
      return;
    }

    setErrorMsg(null);
    setIsEnhancing(true);

    try {
      const promptText =
        selectedPreset.id === 'custom'
          ? customPrompt || 'Enhance quality, details, lighting and sharpness.'
          : selectedPreset.defaultPrompt;

      const res = await fetch('/api/enhance-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: sourceImage,
          enhancementPrompt: promptText,
          presetId: selectedPreset.id,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.paywall) {
          onOpenPaywall();
          throw new Error(data.error || 'Limite grátis atingido. Assinatura necessária.');
        }
        throw new Error(data.error || 'Falha ao processar Modo Melhoria.');
      }

      if (data.dailyQuota && subscription) {
        subscription.dailyQuota = data.dailyQuota;
      }

      let resultImageUrl = data.imageUrl;

      // Se a resposta for idêntica ou o servidor indicar fallback por cota de API
      if (data.isCanvasFallback || resultImageUrl === sourceImage) {
        resultImageUrl = await processImageEnhancement(
          sourceImage,
          selectedPreset.id,
          promptText
        );
      }

      const newRecord: GeneratedImageRecord = {
        id: 'enh_' + Date.now(),
        imageUrl: resultImageUrl,
        originalImageUrl: sourceImage,
        prompt: promptText,
        aspectRatio: '1:1',
        type: 'enhancement',
        createdAt: new Date().toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
        enhancementPreset: selectedPreset.name,
      };

      setEnhancedRecord(newRecord);
      onImageEnhanced(newRecord);
    } catch (err: any) {
      console.warn('Servidor indisponível no Modo Melhoria, executando engine local de nitidez e restauração:', err);
      if (err.message?.includes('Assinatura') || err.message?.includes('Acesso bloqueado')) {
        setErrorMsg(err.message);
      } else if (sourceImage) {
        try {
          const promptText =
            selectedPreset.id === 'custom'
              ? customPrompt || 'Enhance quality, details, lighting and sharpness.'
              : selectedPreset.defaultPrompt;

          const localEnhancedUrl = await processImageEnhancement(
            sourceImage,
            selectedPreset.id,
            promptText
          );

          const fallbackRecord: GeneratedImageRecord = {
            id: 'enh_' + Date.now(),
            imageUrl: localEnhancedUrl,
            originalImageUrl: sourceImage,
            prompt: promptText,
            aspectRatio: '1:1',
            type: 'enhancement',
            createdAt: new Date().toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            }),
            enhancementPreset: selectedPreset.name,
          };

          setEnhancedRecord(fallbackRecord);
          onImageEnhanced(fallbackRecord);
        } catch (localErr) {
          setErrorMsg('Erro ao otimizar a imagem.');
        }
      } else {
        setErrorMsg(err.message || 'Erro ao otimizar a imagem.');
      }
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Non-subscriber / Free Tier Status Banner */}
      {!isActiveSubscriber && (
        <div className="p-4 rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/40 via-zinc-900 to-violet-950/40 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${freeEnhancementsRemaining > 0 ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' : 'bg-rose-500/20 text-rose-300 border-rose-500/30'}`}>
              {freeEnhancementsRemaining > 0 ? <Zap className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                {freeEnhancementsRemaining > 0 ? (
                  <>⚡ Plano Gratuito: 1 Melhoria Diária Liberada</>
                ) : (
                  <>🔒 Cota Gratuita de Hoje Utilizada (1/1)</>
                )}
              </h3>
              <p className="text-xs text-zinc-400">
                {freeEnhancementsRemaining > 0 ? (
                  <>Você possui <strong className="text-cyan-300 font-semibold">1 melhoria de foto gratuita hoje</strong>. Assine o <strong className="text-violet-300">Nuvora Pro (R$ 69,90/mês)</strong> para ilimitado.</>
                ) : (
                  <>Sua melhoria gratuita de hoje foi consumida. Renova amanhã ou assine o <strong className="text-violet-300">Nuvora Pro</strong> para usar sem limites.</>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onOpenPaywall}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 text-white text-xs font-bold shadow-lg shadow-cyan-600/30 hover:scale-[1.02] transition-all cursor-pointer whitespace-nowrap"
          >
            Assinar Pro por R$ 69,90/mês
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Preset Options & Configuration (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Upload Card */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-xl">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-cyan-400" /> Imagem de Origem
            </label>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />

            {!sourceImage ? (
              <div
                onClick={() => {
                  if (!canEnhance) {
                    onOpenPaywall();
                  } else {
                    fileInputRef.current?.click();
                  }
                }}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 ${
                  canEnhance
                    ? 'border-zinc-800 bg-zinc-900/60 hover:border-cyan-500/50 hover:bg-zinc-900'
                    : 'border-zinc-800 bg-zinc-900/40 opacity-60'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    {canEnhance ? 'Clique ou arraste uma imagem aqui' : '🔒 Limite Grátis Atingido'}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Suporta PNG, JPG, WebP de até 20MB
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative rounded-xl border border-zinc-800 overflow-hidden bg-zinc-900 p-2 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={sourceImage}
                    alt="Original"
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 object-cover rounded-lg border border-zinc-700"
                  />
                  <div>
                    <p className="text-xs font-bold text-white">Imagem Carregada</p>
                    <p className="text-[10px] text-zinc-400">Pronta para o Modo Melhoria</p>
                  </div>
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={!isActiveSubscriber || isEnhancing}
                  className="text-xs px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium transition-colors cursor-pointer"
                >
                  Trocar
                </button>
              </div>
            )}
          </div>

          {/* Enhancement Presets */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3 shadow-xl">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-violet-400" /> Presets de Melhoria IA
            </label>

            <div className="space-y-2">
              {ENHANCEMENT_PRESETS.map((preset) => {
                const isSelected = selectedPreset.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => setSelectedPreset(preset)}
                    disabled={!isActiveSubscriber || isEnhancing}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1 ${
                      isSelected
                        ? 'border-cyan-500 bg-gradient-to-r from-cyan-950/30 to-violet-950/30 text-white shadow-md'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                    } disabled:opacity-50`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{preset.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-medium">
                        {preset.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-snug">{preset.description}</p>
                  </button>
                );
              })}
            </div>

            {/* Custom Prompt Box when 'custom' preset is selected */}
            {selectedPreset.id === 'custom' && (
              <div className="pt-2">
                <textarea
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  disabled={!isActiveSubscriber || isEnhancing}
                  placeholder="Escreva como deseja transformar esta imagem (ex: 'Adicionar efeito de luzes de estúdio, aumentar contraste e dar um toque cinematográfico')..."
                  rows={3}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:border-cyan-500 focus:outline-none transition-all resize-none"
                />
              </div>
            )}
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

          {/* Apply Enhancement Button */}
          <button
            onClick={handleEnhance}
            disabled={isEnhancing || !sourceImage}
            className={`w-full relative group overflow-hidden rounded-xl p-4 font-bold text-sm text-white shadow-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
              canEnhance && sourceImage
                ? 'bg-gradient-to-r from-cyan-600 via-indigo-600 to-violet-600 shadow-cyan-600/30 hover:shadow-cyan-600/50 hover:scale-[1.005]'
                : 'bg-zinc-800 border border-zinc-700 text-zinc-400'
            } disabled:opacity-60`}
          >
            {isEnhancing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Otimizando Imagem no Modo Melhoria...</span>
              </>
            ) : isActiveSubscriber ? (
              <>
                <Wand2 className="w-5 h-5 text-cyan-300" />
                <span>Aplicar Modo Melhoria com IA (Ilimitado Pro)</span>
              </>
            ) : canEnhance ? (
              <>
                <Zap className="w-5 h-5 text-cyan-300" />
                <span>Aplicar 1 Melhoria Gratuita Hoje (1/1 Crédito)</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-rose-400" />
                <span>Limite Grátis Atingido — Assinar Nuvora Pro (R$ 69,90/mês)</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Comparison Display (7 cols) */}
        <div className="lg:col-span-7">
          <div className="sticky top-24 rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-xl min-h-[500px] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-400" /> Comparativo de Qualidade
              </span>

              {enhancedRecord && (
                <button
                  onMouseDown={() => setShowOriginal(true)}
                  onMouseUp={() => setShowOriginal(false)}
                  onMouseLeave={() => setShowOriginal(false)}
                  onTouchStart={() => setShowOriginal(true)}
                  onTouchEnd={() => setShowOriginal(false)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold select-none cursor-pointer hover:bg-cyan-500/30"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showOriginal ? 'Mostrando Original' : 'Segure p/ Ver Original'}</span>
                </button>
              )}
            </div>

            {/* Display Area */}
            <div className="relative flex-1 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden flex items-center justify-center p-2 min-h-[380px]">
              {isEnhancing ? (
                <div className="text-center p-6 space-y-4">
                  <div className="relative w-16 h-16 mx-auto">
                    <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 animate-spin" />
                    <Wand2 className="w-6 h-6 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Refinando Texturas e Iluminação</p>
                    <p className="text-xs text-zinc-400 mt-1">A IA está reconstruindo os detalhes em resolução máxima...</p>
                  </div>
                </div>
              ) : enhancedRecord ? (
                <div className="relative w-full h-full flex flex-col items-center justify-center">
                  <img
                    src={showOriginal ? enhancedRecord.originalImageUrl : enhancedRecord.imageUrl}
                    alt="Resultado Modo Melhoria"
                    referrerPolicy="no-referrer"
                    className="max-h-[440px] w-auto object-contain rounded-lg shadow-2xl transition-all"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-bold text-cyan-300 border border-cyan-500/30">
                    {showOriginal ? 'ORIGINAL' : `MELHORADA (${enhancedRecord.enhancementPreset})`}
                  </div>
                </div>
              ) : sourceImage ? (
                <div className="relative w-full h-full flex flex-col items-center justify-center">
                  <img
                    src={sourceImage}
                    alt="Original Uploaded"
                    referrerPolicy="no-referrer"
                    className="max-h-[440px] w-auto object-contain rounded-lg shadow-xl opacity-90"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-bold text-zinc-300 border border-zinc-700">
                    IMAGEM ORIGINAL (AGUARDANDO APLICAR MELHORIA)
                  </div>
                </div>
              ) : (
                <div className="text-center p-8 space-y-3 text-zinc-500">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-800/60 border border-zinc-700/60 flex items-center justify-center mx-auto text-zinc-400">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-zinc-400">Nenhuma imagem carregada no Modo Melhoria.</p>
                  <p className="text-[11px] text-zinc-600 max-w-xs mx-auto">
                    Faça upload de uma foto à esquerda e selecione um preset para aumentar a qualidade.
                  </p>
                </div>
              )}
            </div>

            {/* Actions for Enhanced Image */}
            {enhancedRecord && !isEnhancing && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2">
                  <a
                    href={enhancedRecord.imageUrl}
                    download={`nuvora_melhorada_${enhancedRecord.id}.png`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-violet-600 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar Imagem Melhorada HD</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
