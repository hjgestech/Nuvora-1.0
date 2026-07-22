import { StyleOption, EnhancementOption, AspectRatio } from '../types';

export const ASPECT_RATIOS: { label: string; value: AspectRatio; ratioText: string; iconSize: string }[] = [
  { label: 'Quadrado (1:1)', value: '1:1', ratioText: '1024x1024', iconSize: 'w-6 h-6' },
  { label: 'Widescreen (16:9)', value: '16:9', ratioText: '1920x1080', iconSize: 'w-8 h-5' },
  { label: 'Vertical (9:16)', value: '9:16', ratioText: '1080x1920', iconSize: 'w-5 h-8' },
  { label: 'Fotografia (4:3)', value: '4:3', ratioText: '1440x1080', iconSize: 'w-7 h-5' },
  { label: 'Retrato (3:4)', value: '3:4', ratioText: '1080x1440', iconSize: 'w-5 h-7' },
];

export const STYLE_OPTIONS: StyleOption[] = [
  {
    id: 'vector-logo',
    name: 'Logotipo & Vetor Pro',
    description: 'Vetor plano, linhas ultra-nítidas, marcas corporativas e tipografia limpa',
    promptSuffix: ', clean flat vector logo design, pristine graphic design emblem, isolated clean background, sharp typography, golden ratio geometry, high contrast corporate branding',
    previewGradient: 'from-violet-500/20 to-cyan-600/30',
    iconName: 'Sparkles',
  },
  {
    id: 'photorealistic',
    name: 'Fotorealista Ultra-HD',
    description: 'Texturas de alta precisão, iluminação cinemática e detalhes 8K',
    promptSuffix: ', photorealistic, 8k resolution, highly detailed textures, cinematic lighting, studio quality photo, raw shot',
    previewGradient: 'from-amber-500/20 to-purple-600/30',
    iconName: 'Camera',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk & Sci-Fi',
    description: 'Luzes neon vibrantes, atmosfera futurista e estética cyberpunk',
    promptSuffix: ', cyberpunk aesthetic, volumetric neon lights, futuristic city background, glowing cyan and magenta reflections, octane render 8k',
    previewGradient: 'from-cyan-500/20 to-fuchsia-600/30',
    iconName: 'Zap',
  },
  {
    id: '3d-render',
    name: '3D Studio & Pixar',
    description: 'Animação 3D expressiva com sombreamento e renderização suave',
    promptSuffix: ', 3d character render, pixar style animation, subsurface scattering, smooth clay lighting, vibrant colors, clean studio background',
    previewGradient: 'from-blue-500/20 to-indigo-600/30',
    iconName: 'Box',
  },
  {
    id: 'anime',
    name: 'Anime & Manga Pro',
    description: 'Estilo de ilustração japonesa com traços marcantes e cores vivas',
    promptSuffix: ', anime style, makoto shinkai aesthetic, detailed background, atmospheric lighting, vibrant anime illustration, masterwork',
    previewGradient: 'from-rose-500/20 to-pink-600/30',
    iconName: 'Sparkles',
  },
  {
    id: 'minimalist',
    name: 'Design Minimalista',
    description: 'Linhas limpas, composição elegante e foco na simplicidade',
    promptSuffix: ', vector minimalist art, clean lines, elegant color palette, high fashion magazine cover style, architectural lighting',
    previewGradient: 'from-slate-500/20 to-zinc-600/30',
    iconName: 'Feather',
  },
  {
    id: 'fantasy',
    name: 'Fantasia Épica',
    description: 'Cenários mágicos, aura mística e renderização cinematográfica',
    promptSuffix: ', epic fantasy illustration, mystical magical glow, ornate atmospheric environment, artstation trending, dramatic lighting',
    previewGradient: 'from-emerald-500/20 to-teal-600/30',
    iconName: 'Wand2',
  },
];

export const ENHANCEMENT_PRESETS: EnhancementOption[] = [
  {
    id: 'sharpen_hd',
    name: '⚡ Aumentar Nitidez & Detalhes',
    description: 'Restaura texturas finas, aumenta a resolução aparente e melhora bordas sem artefatos.',
    defaultPrompt: 'Enhance image clarity, sharpen crisp textures, remove blur, optimize resolution to 4k crisp detail while retaining original subject composition.',
    badge: 'Mais Usado',
  },
  {
    id: 'lighting_color',
    name: '🎨 Iluminação & Cores Pro',
    description: 'Ajusta o alcance dinâmico, realça sombras, corrige balanço de branco e intensifica cores.',
    defaultPrompt: 'Professional color grading, dramatic studio lighting retouching, vibrant color balance, enhanced contrast and shadows, cinematic tone.',
    badge: 'Cinematográfico',
  },
  {
    id: 'studio_artistic',
    name: '✨ Estilo Artístico Luxo',
    description: 'Transforma fotos normais em retratos e paisagens de revista de alta costura.',
    defaultPrompt: 'Transform into a high-fashion luxury editorial photograph, flawless portrait lighting, elegant magazine aesthetic, soft bokeh background.',
    badge: 'Efeito Uau',
  },
  {
    id: 'clean_denoise',
    name: '🔍 Limpar Ruído & Compressão',
    description: 'Remove grãos de baixa luz, artefatos de JPEG e suaviza imperfeições de câmera.',
    defaultPrompt: 'Denoise image, smooth out pixelation artifacts, clean background noise, produce ultra clean smooth surfaces and polished finish.',
    badge: 'Restauração',
  },
  {
    id: 'custom',
    name: '🤖 Prompt Personalizado de Ajuste',
    description: 'Escreva exatamente quais alterações, elementos ou efeitos deseja adicionar ou modificar.',
    defaultPrompt: '',
    badge: 'Customizado',
  },
];

export const PROMPT_SUGGESTIONS = [
  'Gato astronauta explorando uma galáxia flutuante repleta de cristais brilhantes',
  'Café aconchegante em Tóquio sob chuva de pétalas de cerejeira em estilo fotorealista',
  'Supercarro elétrico futurista cruzando uma ponte suspensa em neon à noite',
  'Retrato de uma guerreira cibernética com detalhes em ouro e capacete holográfico',
  'Ilha flutuante no céu com cachoeira cristalina e arquitetura de fantasia mística',
  'Estúdio minimalista de design de interiores com luz solar suave entrando pela janela',
];
