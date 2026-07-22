import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import Stripe from 'stripe';
import OpenAI from 'openai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Body parser with 20mb limit for base64 image data
app.use(express.json({ limit: '20mb' }));

// In-memory session subscription state for demo user
// Default is inactive to showcase the Paywall / Gatekeeper functionality clearly
let currentSubscription = {
  status: 'inactive', // 'active' | 'inactive'
  planName: 'Nuvora Pro',
  priceFormatted: 'R$ 69,90/mês',
  currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  stripeCustomerId: 'cus_demo_nuvora',
  stripeSubscriptionId: null as string | null,
};

// Lazy Stripe Client Initialization
let stripeClient: Stripe | null = null;
function getStripe(): Stripe | null {
  if (!stripeClient && process.env.STRIPE_API_KEY) {
    try {
      stripeClient = new Stripe(process.env.STRIPE_API_KEY, {
        apiVersion: '2025-02-24.acacia' as any,
      });
    } catch (err) {
      console.warn('Could not initialize Stripe client:', err);
    }
  }
  return stripeClient;
}

// Lazy Gemini Client Initialization
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY environment variable is not defined.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || 'dummy-key',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Helper to find OpenAI API Key from any environment variable configuration
function getOpenAiApiKey(): string | null {
  const primaryVars = [
    'OPENAI_API_KEY',
    'OPENAI_KEY',
    'OPEN_AI_KEY',
    'OPEN_AI_API_KEY',
    'VITE_OPENAI_API_KEY',
    'VITE_OPENAI_KEY',
    'OPENAI_SECRET',
    'OPENAI_SECRET_KEY',
  ];

  let rawKey = '';
  for (const name of primaryVars) {
    const val = process.env[name];
    if (val && typeof val === 'string') {
      const clean = val.trim().replace(/^['"]|['"]$/g, '');
      if (clean.length > 5) {
        rawKey = clean;
        break;
      }
    }
  }

  if (!rawKey) {
    // Deep check for any custom key containing "OPENAI" in environment variables
    for (const [key, val] of Object.entries(process.env)) {
      if (key.toUpperCase().includes('OPENAI') && val && typeof val === 'string') {
        const clean = val.trim().replace(/^['"]|['"]$/g, '');
        if (clean.length > 5) {
          rawKey = clean;
          break;
        }
      }
    }
  }

  if (!rawKey) return null;

  // Auto-correct common copy-paste prefix typos (e.g. "ssk-proj..." -> "sk-proj...")
  if (rawKey.startsWith('ssk-')) {
    console.log('[OpenAI Key Sanitizer] Correcting typo prefix ssk- to sk-');
    rawKey = 'sk-' + rawKey.slice(4);
  }

  return rawKey;
}

// Lazy OpenAI Client Initialization (for DALL-E 3 Image Engine)
let openAIClient: OpenAI | null = null;
let lastOpenAiKeyUsed: string | null = null;

function getOpenAI(): OpenAI | null {
  const apiKey = getOpenAiApiKey();
  if (!apiKey) return null;

  if (!openAIClient || lastOpenAiKeyUsed !== apiKey) {
    try {
      openAIClient = new OpenAI({ apiKey });
      lastOpenAiKeyUsed = apiKey;
      console.log(`[OpenAI Engine] Client initialized with key ending in ...${apiKey.slice(-4)}`);
    } catch (err) {
      console.warn('Failed to initialize OpenAI client:', err);
      return null;
    }
  }
  return openAIClient;
}

// --- DAILY FREE QUOTA TRACKER (1 Free Gen + 1 Free Enhancement per day) ---
interface DailyFreeUsage {
  date: string;
  generationsUsed: number;
  enhancementsUsed: number;
}

let freeUsage: DailyFreeUsage = {
  date: new Date().toISOString().split('T')[0],
  generationsUsed: 0,
  enhancementsUsed: 0,
};

function checkAndResetDailyUsage() {
  const today = new Date().toISOString().split('T')[0];
  if (freeUsage.date !== today) {
    freeUsage = {
      date: today,
      generationsUsed: 0,
      enhancementsUsed: 0,
    };
  }
}

function getDailyQuotaResponse() {
  checkAndResetDailyUsage();
  return {
    date: freeUsage.date,
    generationsLimit: 1,
    generationsUsed: freeUsage.generationsUsed,
    generationsRemaining: Math.max(0, 1 - freeUsage.generationsUsed),
    enhancementsLimit: 1,
    enhancementsUsed: freeUsage.enhancementsUsed,
    enhancementsRemaining: Math.max(0, 1 - freeUsage.enhancementsUsed),
  };
}

// --- SUBSCRIPTION & STRIPE API ROUTES ---

// 1. Get current subscription status
app.get('/api/subscription/status', (req: Request, res: Response) => {
  const hasStripeKey = Boolean(process.env.STRIPE_API_KEY);
  const hasStripePrice = Boolean(process.env.STRIPE_PRICE_ID);

  const sub = {
    ...currentSubscription,
    dailyQuota: getDailyQuotaResponse(),
  };

  res.json({
    subscription: sub,
    stripeConfigured: hasStripeKey && hasStripePrice,
    stripeApiKeySet: hasStripeKey,
    stripePriceIdSet: hasStripePrice,
    openAiConfigured: Boolean(getOpenAiApiKey()),
  });
});

// 2. Toggle demo subscription state (for testing paywall vs active status)
app.post('/api/subscription/toggle-demo', (req: Request, res: Response) => {
  const { status } = req.body;
  if (status === 'active' || status === 'inactive') {
    currentSubscription.status = status;
    if (status === 'active') {
      currentSubscription.stripeSubscriptionId = 'sub_demo_' + Date.now();
    } else {
      currentSubscription.stripeSubscriptionId = null;
    }
  } else {
    currentSubscription.status = currentSubscription.status === 'active' ? 'inactive' : 'active';
  }

  res.json({
    success: true,
    subscription: currentSubscription,
    message: `Status de assinatura alterado para: ${currentSubscription.status.toUpperCase()}`,
  });
});

// 3. Create Stripe Checkout Session (R$ 69,90 / mês)
app.post('/api/stripe/checkout', async (req: Request, res: Response) => {
  try {
    const stripe = getStripe();
    const appUrl = process.env.APP_URL || `http://localhost:${PORT}`;
    const priceId = process.env.STRIPE_PRICE_ID;

    // If Stripe is configured with valid credentials
    if (stripe) {
      const sessionParams: Stripe.Checkout.SessionCreateParams = {
        payment_method_types: ['card'],
        mode: 'subscription',
        success_url: `${appUrl}?subscription=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}?subscription=canceled`,
        customer_email: 'cliente@nuvora.ai',
        line_items: priceId
          ? [{ price: priceId, quantity: 1 }]
          : [
              {
                price_data: {
                  currency: 'brl',
                  product_data: {
                    name: 'Nuvora Pro - Assinatura Mensal',
                    description: 'Acesso ilimitado ao gerador de imagens IA e Modo Melhoria Nuvora.',
                  },
                  unit_amount: 6990, // R$ 69,90 em centavos
                  recurring: {
                    interval: 'month',
                  },
                },
                quantity: 1,
              },
            ],
      };

      const session = await stripe.checkout.sessions.create(sessionParams);
      res.json({
        url: session.url,
        sessionId: session.id,
        simulated: false,
      });
      return;
    }

    // Fallback: Simulated Stripe Checkout mode when API key is not configured locally
    // Automatically sets user as active upon simulated redirect or callback
    currentSubscription.status = 'active';
    currentSubscription.stripeSubscriptionId = 'sub_simulated_' + Date.now();

    res.json({
      url: `${appUrl}?subscription=success&session_id=cs_simulated_${Date.now()}`,
      sessionId: `cs_simulated_${Date.now()}`,
      simulated: true,
      message: 'Modo de simulação Stripe executado com sucesso (Chave Stripe pode ser configurada no .env). Assinatura ativada!',
    });
  } catch (error: any) {
    console.error('Error creating Stripe checkout session:', error);
    res.status(500).json({
      error: error.message || 'Erro ao criar sessão de checkout no Stripe.',
    });
  }
});

// 4. Confirm Subscription Callback (when coming back from checkout)
app.post('/api/stripe/confirm-subscription', (req: Request, res: Response) => {
  const { sessionId } = req.body;
  if (sessionId) {
    currentSubscription.status = 'active';
    currentSubscription.stripeSubscriptionId = 'sub_' + sessionId;
    res.json({ success: true, subscription: currentSubscription });
  } else {
    res.status(400).json({ error: 'Session ID ausente' });
  }
});

// --- GEMINI AI IMAGE API ROUTES ---

// --- FALLBACK HELPERS FOR AI GENERATION WHEN API QUOTA EXHAUSTED ---
function sanitizePromptForImageEngine(rawPrompt: string): string {
  if (!rawPrompt) return '';

  // Remove code blocks, markdown headers, bold/italics, bullet lists, emojis & quotes
  let clean = rawPrompt
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^#+\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^[\s>*-]+(\d+\.)?\s+/gm, '')
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7BF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    .replace(/[\"\"'']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip intro headers if present
  clean = clean.replace(/^(prompt expandido|aqui está o prompt|prompt pronto|composição principal|prompt em português):/i, '').trim();

  return clean;
}

async function generateFallbackImage(prompt: string, aspectRatio: string = '1:1'): Promise<string> {
  let width = 1024;
  let height = 1024;
  if (aspectRatio === '16:9') { width = 1280; height = 720; }
  else if (aspectRatio === '9:16') { width = 720; height = 1280; }
  else if (aspectRatio === '4:3') { width = 1024; height = 768; }
  else if (aspectRatio === '3:4') { width = 768; height = 1024; }

  const cleanPrompt = sanitizePromptForImageEngine(prompt);
  const encodedPrompt = encodeURIComponent(cleanPrompt);
  const seed = Math.floor(Math.random() * 1000000);
  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true&enhance=true`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const response = await fetch(pollinationsUrl, { signal: controller.signal });
    clearTimeout(timeout);

    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString('base64');
      const contentType = response.headers.get('content-type') || 'image/jpeg';
      return `data:${contentType};base64,${base64}`;
    }
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      console.log('Fallback image request timeout reached, passing direct streaming URL.');
    } else {
      console.log('Fallback image fetch notice:', err?.message || err);
    }
  }
  return pollinationsUrl;
}

// 5. Generate Image Route (Allowed 1/day for Free, Unlimited for Pro)
app.post('/api/generate-image', async (req: Request, res: Response) => {
  const isPro = currentSubscription.status === 'active';
  const dailyQuota = getDailyQuotaResponse();

  if (!isPro && dailyQuota.generationsRemaining <= 0) {
    res.status(403).json({
      error: 'Você atingiu seu limite gratuito de 1 geração de imagem hoje. Assine o Nuvora Pro (R$ 69,90/mês) para ter acesso ilimitado!',
      paywall: true,
      dailyQuota,
    });
    return;
  }

  try {
    const { prompt, aspectRatio = '1:1', styleSuffix = '' } = req.body;

    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'O prompt é obrigatório.' });
      return;
    }

    const cleanPrompt = sanitizePromptForImageEngine(prompt);

    // Detect vector / logo intent to avoid applying conflicting photo suffixes
    const isLogoOrVector = /logotipo|logo|vetor|vector|emblema|sigla|marca|tipografia|behance|identidade visual/i.test(cleanPrompt);
    let effectiveStyleSuffix = styleSuffix;
    if (isLogoOrVector && !styleSuffix.includes('vector')) {
      effectiveStyleSuffix = ', clean flat vector logo design, isolated clean background, sharp typography, golden ratio geometry, high contrast corporate branding';
    }

    const fullPrompt = `${cleanPrompt}${effectiveStyleSuffix}`;
    let imageUrl = '';
    let engineUsed = 'Default';

    const openAiApiKey = getOpenAiApiKey();
    const openAI = getOpenAI();

    // Priority 1: OpenAI DALL-E (Attempted first if OpenAI key is present)
    if (openAiApiKey && openAI) {
      console.log('[Nuvora Engine] Generating image using OpenAI DALL-E 3...');
      try {
        let size: '1024x1024' | '1792x1024' | '1024x1792' = '1024x1024';
        if (aspectRatio === '16:9') size = '1792x1024';
        if (aspectRatio === '9:16') size = '1024x1792';

        const openAiRes = await openAI.images.generate({
          model: 'dall-e-3',
          prompt: fullPrompt.slice(0, 3900),
          n: 1,
          size: size,
          quality: 'standard',
        });

        if (openAiRes.data?.[0]?.b64_json) {
          imageUrl = `data:image/png;base64,${openAiRes.data[0].b64_json}`;
          engineUsed = 'OpenAI DALL-E 3';
        } else if (openAiRes.data?.[0]?.url) {
          imageUrl = openAiRes.data[0].url;
          engineUsed = 'OpenAI DALL-E 3';
        }
      } catch (openAiErr: any) {
        console.log('[Nuvora Engine] DALL-E 3 primary model notice:', openAiErr?.status || 'Switching to DALL-E 2...');
        // Try DALL-E 2 if DALL-E 3 fails
        try {
          console.log('[Nuvora Engine] Retrying with OpenAI DALL-E 2...');
          const openAiRes2 = await openAI.images.generate({
            model: 'dall-e-2',
            prompt: fullPrompt.slice(0, 950),
            n: 1,
            size: '1024x1024',
          });

          if (openAiRes2.data?.[0]?.b64_json) {
            imageUrl = `data:image/png;base64,${openAiRes2.data[0].b64_json}`;
            engineUsed = 'OpenAI DALL-E 2';
          } else if (openAiRes2.data?.[0]?.url) {
            imageUrl = openAiRes2.data[0].url;
            engineUsed = 'OpenAI DALL-E 2';
          }
        } catch (dalle2Err: any) {
          console.log('[Nuvora Engine] DALL-E 2 secondary model notice, switching to Gemini...');
        }
      }
    }

    // Priority 2: Gemini Image Generation Engine (Used if OpenAI fails or key is missing)
    if (!imageUrl) {
      console.log('[Nuvora Engine] Utilizing Gemini image generator engine...');
      const ai = getGemini();
      const candidateModels = ['gemini-3.1-flash-lite-image'];

      for (const modelName of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: {
              parts: [{ text: fullPrompt }],
            },
            config: {
              imageConfig: {
                aspectRatio: aspectRatio as any,
              },
            },
          });

          const candidate = response.candidates?.[0];
          if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
              if (part.inlineData?.data) {
                const mimeType = part.inlineData.mimeType || 'image/png';
                imageUrl = `data:${mimeType};base64,${part.inlineData.data}`;
                engineUsed = 'Gemini AI';
                break;
              }
            }
          }
          if (imageUrl) break;
        } catch (modelErr: any) {
          console.log(`Gemini image generation model call notice: switching to fallback generator.`);
        }
      }
    }

    // Priority 3: Pollinations / Direct Canvas Fallback Engine
    if (!imageUrl) {
      console.log('[Nuvora Engine] Utilizing Pollinations image fallback...');
      imageUrl = await generateFallbackImage(fullPrompt, aspectRatio);
      engineUsed = 'Pollinations Engine';
    }

    // Increment free daily usage if not Pro
    if (!isPro) {
      freeUsage.generationsUsed += 1;
    }

    res.json({
      success: true,
      imageUrl,
      prompt: fullPrompt,
      aspectRatio,
      createdAt: new Date().toISOString(),
      dailyQuota: getDailyQuotaResponse(),
    });
  } catch (error: any) {
    console.error('Error generating image:', error);
    res.status(500).json({
      error: error.message || 'Erro ao processar geração de imagem.',
    });
  }
});

// 6. Enhance Image Route ("Modo Melhoria" - Allowed 1/day for Free, Unlimited for Pro)
app.post('/api/enhance-image', async (req: Request, res: Response) => {
  const isPro = currentSubscription.status === 'active';
  const dailyQuota = getDailyQuotaResponse();

  if (!isPro && dailyQuota.enhancementsRemaining <= 0) {
    res.status(403).json({
      error: 'Você atingiu seu limite gratuito de 1 melhoria de imagem hoje. Assine o Nuvora Pro (R$ 69,90/mês) para ter acesso ilimitado!',
      paywall: true,
      dailyQuota,
    });
    return;
  }

  try {
    const { imageBase64, enhancementPrompt, presetId } = req.body;

    if (!imageBase64) {
      res.status(400).json({ error: 'A imagem original é obrigatória para o Modo Melhoria.' });
      return;
    }

    // Clean base64 string
    const base64Clean = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const mimeTypeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
    const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/png';

    const promptText = enhancementPrompt || 'Enhance clarity, lighting, texture, sharpen details and improve quality.';

    let enhancedImageUrl = '';
    let isCanvasFallback = false;

    const openAiApiKey = getOpenAiApiKey();
    const openAI = getOpenAI();

    // Priority 1: OpenAI DALL-E 3
    if (openAiApiKey && openAI) {
      console.log('[Nuvora Engine] Enhancing image using OpenAI DALL-E 3...');
      try {
        const openAiRes = await openAI.images.generate({
          model: 'dall-e-3',
          prompt: `High precision professional enhancement: ${promptText}. Masterpiece quality, 8k resolution, razor sharp details, studio grade illumination.`.slice(0, 3900),
          n: 1,
          size: '1024x1024',
          quality: 'standard',
        });

        if (openAiRes.data?.[0]?.b64_json) {
          enhancedImageUrl = `data:image/png;base64,${openAiRes.data[0].b64_json}`;
        } else if (openAiRes.data?.[0]?.url) {
          enhancedImageUrl = openAiRes.data[0].url;
        }
      } catch (openAiErr: any) {
        console.log('[Nuvora Engine] DALL-E 3 enhancement model notice, trying DALL-E 2...');
        try {
          console.log('[Nuvora Engine] Retrying enhancement with OpenAI DALL-E 2...');
          const openAiRes2 = await openAI.images.generate({
            model: 'dall-e-2',
            prompt: `High precision professional enhancement: ${promptText}`.slice(0, 950),
            n: 1,
            size: '1024x1024',
          });
          if (openAiRes2.data?.[0]?.b64_json) {
            enhancedImageUrl = `data:image/png;base64,${openAiRes2.data[0].b64_json}`;
          } else if (openAiRes2.data?.[0]?.url) {
            enhancedImageUrl = openAiRes2.data[0].url;
          }
        } catch (dalle2Err: any) {
          console.log('[Nuvora Engine] DALL-E 2 enhancement model notice, switching to Gemini...');
        }
      }
    }

    // Priority 2: Gemini Image Enhancement Engine
    if (!enhancedImageUrl) {
      console.log('[Nuvora Engine] Utilizing Gemini image enhancer...');
      const ai = getGemini();
      const candidateModels = ['gemini-3.1-flash-lite-image'];

      for (const modelName of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: {
              parts: [
                {
                  inlineData: {
                    data: base64Clean,
                    mimeType: mimeType,
                  },
                },
                {
                  text: `Image Enhancement Request: ${promptText}. Maintain original subject composition, but elevate sharpness, lighting, 8k textures and contrast.`,
                },
              ],
            },
          });

          const candidate = response.candidates?.[0];
          if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
              if (part.inlineData?.data) {
                const resMime = part.inlineData.mimeType || 'image/png';
                enhancedImageUrl = `data:${resMime};base64,${part.inlineData.data}`;
                break;
              }
            }
          }
          if (enhancedImageUrl) break;
        } catch (err: any) {
          console.log(`Gemini enhancement model call notice: switching to fallback generator.`);
        }
      }
    }

    // Fallback for enhancement if engines failed
    if (!enhancedImageUrl) {
      console.log('Utilizing client/server canvas enhancement engine on source image...');
      enhancedImageUrl = imageBase64;
      isCanvasFallback = true;
    }

    // Increment free daily usage if not Pro
    if (!isPro) {
      freeUsage.enhancementsUsed += 1;
    }

    res.json({
      success: true,
      imageUrl: enhancedImageUrl,
      originalImageUrl: imageBase64,
      isCanvasFallback,
      prompt: promptText,
      presetId,
      createdAt: new Date().toISOString(),
      dailyQuota: getDailyQuotaResponse(),
    });
  } catch (error: any) {
    console.error('Error enhancing image:', error);
    res.status(500).json({
      error: error.message || 'Erro ao aplicar o Modo Melhoria na imagem.',
    });
  }
});

// 7. Prompt Enhancer Route
app.post('/api/enhance-prompt', async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      res.status(400).json({ error: 'Prompt ausente.' });
      return;
    }

    let enhanced = '';
    try {
      const ai = getGemini();
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: `Você é um engenheiro de prompts especialista para modelos de IA de geração de imagens (Midjourney v6, DALL-E 3, Flux, Imagen).
Transforme a ideia do usuário em um único prompt contínuo e altamente otimizado em português com palavras-chave técnicas em inglês.
REGRAS RÍGIDAS:
1. Retorne APENAS o texto do prompt final sem explicações, sem títulos markdown (como ### ou **), sem emojis, sem listas numeradas e sem aspas.
2. Se o pedido envolver logotipo, marca ou vetor, force especificações de vetor limpo, proporção áurea, fundo isolado e tipografia de alta precisão.
3. Não inclua mensagens como "Aqui está o prompt:" ou "Prompt expandido:". Retorne direto o prompt.

Ideia do usuário: "${prompt}"`,
      });
      if (response.text) {
        enhanced = sanitizePromptForImageEngine(response.text.trim());
      }
    } catch (e) {
      console.warn('Gemini prompt enhancer failed, using local rule expansion:', e);
    }

    if (!enhanced) {
      enhanced = sanitizePromptForImageEngine(`${prompt}, altamente detalhado, vetor limpo e nítido, iluminação de estúdio profissional, qualidade 8k, proporção áurea`);
    }

    res.json({ enhancedPrompt: enhanced });
  } catch (error: any) {
    console.error('Error enhancing prompt:', error);
    res.status(500).json({ error: 'Erro ao otimizar prompt.' });
  }
});

// --- VITE & STATIC FILES ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Nuvora SaaS Server executando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
