import React, { useState } from 'react';
import { Download, Sparkles, Wand2, Trash2, Filter, Copy, Check, Eye } from 'lucide-react';
import { GeneratedImageRecord } from '../types';

interface GalleryProps {
  records: GeneratedImageRecord[];
  onDeleteRecord: (id: string) => void;
  onSendToEnhancer: (imageUrl: string) => void;
}

export const Gallery: React.FC<GalleryProps> = ({
  records,
  onDeleteRecord,
  onSendToEnhancer,
}) => {
  const [filter, setFilter] = useState<'all' | 'generation' | 'enhancement'>('all');
  const [selectedImage, setSelectedImage] = useState<GeneratedImageRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredRecords = records.filter((r) => {
    if (filter === 'generation') return r.type === 'generation';
    if (filter === 'enhancement') return r.type === 'enhancement';
    return true;
  });

  const handleCopyPrompt = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
      {/* Gallery Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Sua Galeria Nuvora</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 font-mono">
              {records.length} item(ns)
            </span>
          </h3>
          <p className="text-xs text-zinc-400">
            Acervo das suas criações e imagens tratadas no Modo Melhoria.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              filter === 'all'
                ? 'bg-violet-600 text-white font-bold shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Todas ({records.length})
          </button>
          <button
            onClick={() => setFilter('generation')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              filter === 'generation'
                ? 'bg-violet-600 text-white font-bold shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Geradas ({records.filter((r) => r.type === 'generation').length})
          </button>
          <button
            onClick={() => setFilter('enhancement')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer ${
              filter === 'enhancement'
                ? 'bg-violet-600 text-white font-bold shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Melhoradas ({records.filter((r) => r.type === 'enhancement').length})
          </button>
        </div>
      </div>

      {/* Grid Display */}
      {filteredRecords.length === 0 ? (
        <div className="py-20 text-center space-y-3 rounded-2xl border border-dashed border-zinc-800 bg-zinc-950 p-8">
          <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-500">
            <Sparkles className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-white">Nenhum registro na galeria</h4>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Gere novas imagens com a IA ou utilize o Modo Melhoria para povoar o seu acervo pessoal.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredRecords.map((item) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 p-3 space-y-3 shadow-md hover:border-zinc-700 transition-all flex flex-col justify-between"
            >
              {/* Image Preview Container */}
              <div
                onClick={() => setSelectedImage(item)}
                className="relative overflow-hidden rounded-xl bg-zinc-900 aspect-square cursor-pointer flex items-center justify-center"
              >
                <img
                  src={item.imageUrl}
                  alt={item.prompt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                  <span className="text-xs font-semibold text-white flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" /> Clique para Expandir
                  </span>
                </div>

                {/* Tag Badge */}
                <div className="absolute top-2 left-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-md ${
                      item.type === 'enhancement'
                        ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/30'
                        : 'bg-violet-950/80 text-violet-300 border-violet-500/30'
                    }`}
                  >
                    {item.type === 'enhancement' ? 'MELHORADA' : 'GERADA IA'}
                  </span>
                </div>
              </div>

              {/* Card Footer Details */}
              <div className="space-y-2">
                <p className="text-xs text-zinc-300 font-medium line-clamp-2 leading-tight">
                  "{item.prompt}"
                </p>

                <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-900">
                  <span>{item.createdAt}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopyPrompt(item.id, item.prompt)}
                      className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white cursor-pointer"
                      title="Copiar prompt"
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    {item.type === 'generation' && (
                      <button
                        onClick={() => onSendToEnhancer(item.imageUrl)}
                        className="p-1.5 rounded hover:bg-zinc-800 text-cyan-400 hover:text-cyan-300 cursor-pointer"
                        title="Enviar para Modo Melhoria"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <a
                      href={item.imageUrl}
                      download={`nuvora_${item.id}.png`}
                      className="p-1.5 rounded hover:bg-zinc-800 text-violet-400 hover:text-violet-300 cursor-pointer"
                      title="Baixar imagem"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>

                    <button
                      onClick={() => onDeleteRecord(item.id)}
                      className="p-1.5 rounded hover:bg-rose-500/20 text-zinc-500 hover:text-rose-400 cursor-pointer"
                      title="Excluir"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="relative max-w-4xl w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-2xl">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white text-xl font-bold cursor-pointer"
            >
              ✕
            </button>

            <div className="flex items-center justify-center bg-zinc-900 rounded-xl overflow-hidden max-h-[70vh] p-2">
              <img
                src={selectedImage.imageUrl}
                alt={selectedImage.prompt}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto object-contain rounded"
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-white">"{selectedImage.prompt}"</p>
              <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-zinc-900">
                <span>Criada em: {selectedImage.createdAt} • Formato: {selectedImage.aspectRatio}</span>
                <a
                  href={selectedImage.imageUrl}
                  download={`nuvora_${selectedImage.id}.png`}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold cursor-pointer flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Baixar Imagem 8K
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
