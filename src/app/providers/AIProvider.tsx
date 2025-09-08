import type { ReactNode } from "react";
import { createContext, useContext, useCallback, useRef, useState, useEffect } from "react";

// Declaraciones para Web AI APIs experimentales
declare global {
  interface Window {
    // Web AI APIs (Chrome Experimental)
    ai?: {
      canCreateTextSession(): Promise<'readily' | 'after-download' | 'no'>;
      createTextSession(options?: { temperature?: number; topK?: number }): Promise<AITextSession>;
      languageModel?: {
        capabilities(): Promise<{ available: 'readily' | 'after-download' | 'no' }>;
        create(options?: { temperature?: number; topK?: number }): Promise<AILanguageModel>;
      };
    };
    translation?: {
      canDetect(): Promise<'readily' | 'after-download' | 'no'>;
      createDetector(): Promise<LanguageDetector>;
      canTranslate(options: { sourceLanguage: string; targetLanguage: string }): Promise<'readily' | 'after-download' | 'no'>;
      createTranslator(options: { sourceLanguage: string; targetLanguage: string }): Promise<Translator>;
    };
    summarizer?: {
      capabilities(): Promise<{ available: 'readily' | 'after-download' | 'no' }>;
      create(options?: { 
        type?: 'tl;dr' | 'key-points' | 'teaser' | 'headline'; 
        format?: 'markdown' | 'plain-text'; 
        length?: 'short' | 'medium' | 'long' 
      }): Promise<AISummarizer>;
    };
    // Speech APIs
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }

  interface AITextSession {
    prompt(input: string): Promise<string>;
    promptStreaming(input: string): ReadableStream<string>;
    destroy(): void;
  }

  interface AILanguageModel {
    prompt(input: string): Promise<string>;
    promptStreaming(input: string): ReadableStream<string>;
    destroy(): void;
  }

  interface LanguageDetector {
    detect(text: string): Promise<{ detectedLanguage: string; confidence: number }[]>;
  }

  interface Translator {
    translate(text: string): Promise<string>;
  }

  interface AISummarizer {
    summarize(text: string): Promise<string>;
    destroy(): void;
  }
}

interface TextAnalysis {
  wordCount: number;
  characterCount: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  readabilityScore: number;
  avgWordsPerSentence: number;
}

interface DeviceInfo {
  userAgent: string;
  language: string;
  platform: string;
  cookieEnabled: boolean;
  onLine: boolean;
  memoryInfo?: any;
}

interface AIContextType {
  // Generación de texto con IA nativa del navegador
  generateText: (prompt: string) => Promise<string>;
  creativeEmoji: (text: string) => Promise<string>;
  // Generación de emojis creativos (no solo sentimiento)
  // Generación de texto en streaming (si el backend lo soporta)
  generateTextStream?: (prompt: string, onToken: (chunk: string) => void) => Promise<string>;
  
  // Traducción con Web API o Transformers.js
  translateText: (text: string, targetLang: string) => Promise<string>;
  detectLanguage: (text: string) => Promise<string>;
  
  // Resumen de texto
  summarizeText: (text: string, type?: 'tl;dr' | 'key-points' | 'teaser') => Promise<string>;
  
  // Speech APIs nativas
  speakText: (text: string, options?: { lang?: string; rate?: number; pitch?: number }) => Promise<void>;
  startListening: (onResult: (text: string) => void, onError?: (error: string) => void) => void;
  stopListening: () => void;
  
  // Análisis de sentimientos (usando Transformers.js)
  analyzeSentiment: (text: string) => Promise<{ label: string; score: number }>;
  
  // Análisis de texto
  analyzeText: (text: string) => TextAnalysis;
  extractKeywords: (text: string) => string[];
  
  // Utilidades visuales
  generateColor: (text: string) => string;
  
  // Web APIs avanzadas
  captureScreen: () => Promise<string | null>;
  vibrate: (pattern: number | number[]) => void;
  getDeviceInfo: () => DeviceInfo;
  
  // Modelo local (WebGPU/WebLLM)
  loadLocalModel: (modelId?: string) => Promise<void>;
  unloadLocalModel: () => void;
  localModel: {
    loaded: boolean;
    modelId?: string;
    progress?: { percent: number; text: string } | null;
    supported: boolean; // WebGPU disponible
  };
  
  // Estado de capacidades (simplificado para compatibilidad)
  capabilities: {
    webAI: boolean;
  webgpu: boolean;
  webllm: boolean;
    translation: boolean;
    summarization: boolean;
    speech: boolean;
    transformers: boolean;
    huggingface?: boolean;
  };
  
  // Información detallada de capacidades
  capabilitiesDetails?: {
    webAI: { available: boolean; method: string };
    translation: { available: boolean; method: string };
    summarization: { available: boolean; method: string };
    speech: { available: boolean; method: string };
    transformers: { available: boolean; method: string };
    huggingface: { available: boolean; method: string };
  };
}

interface SpeechSynthesisUtteranceOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
}

interface TextAnalysis {
  wordCount: number;
  characterCount: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  readabilityScore: number;
  avgWordsPerSentence: number;
}

interface DeviceInfo {
  userAgent: string;
  language: string;
  platform: string;
  cookieEnabled: boolean;
  onLine: boolean;
  memoryInfo?: any;
}

const AIContext = createContext<AIContextType | undefined>(undefined);

export function AIProvider({ children }: { children: ReactNode }) {
  console.log("AIProvider renderizando");
  
  const recognitionRef = useRef<any>(null);
  const sessionRef = useRef<AITextSession | null>(null);
  const translatorRef = useRef<Translator | null>(null);
  const summarizerRef = useRef<AISummarizer | null>(null);
  // WebLLM
  const engineRef = useRef<any | null>(null);
  const [localModelState, setLocalModelState] = useState<{
    loaded: boolean;
    modelId?: string;
    progress: { percent: number; text: string } | null;
    supported: boolean;
  }>({ loaded: false, modelId: undefined, progress: null, supported: typeof (navigator as any).gpu !== 'undefined' });

  // Inicializar Web AI APIs
  const initializeWebAI = useCallback(async () => {
    try {
      if (window.ai?.canCreateTextSession) {
        const available = await window.ai.canCreateTextSession();
        if (available === 'readily') {
          sessionRef.current = await window.ai.createTextSession({
            temperature: 0.7,
            topK: 3
          });
        }
      }
    } catch (error) {
      console.warn('Web AI no disponible:', error);
    }
  }, []);

  // Cargar modelo local WebLLM
  const loadLocalModel = useCallback(async (modelId = 'gemma-2b-it-q4f16_1-MLC') => {
    if (!('gpu' in navigator)) {
      setLocalModelState(s => ({ ...s, supported: false }));
      throw new Error('WebGPU no está disponible en este navegador');
    }
    if (engineRef.current) return; // ya cargado
    setLocalModelState(s => ({ ...s, progress: { percent: 0, text: 'Inicializando...' } }));

  const { CreateMLCEngine, prebuiltAppConfig } = await import('@mlc-ai/web-llm');
  const config = prebuiltAppConfig; // configuración preconstruida
  // Verificar si el modelo solicitado existe en la lista; si no, usar por defecto
  const list = (config as any).model_list as Array<{ model_id: string }> | undefined;
  const exists = Array.isArray(list) && list.some(m => m.model_id === modelId);
  const selected = exists ? modelId : 'gemma-2b-it-q4f16_1-MLC';

    engineRef.current = await CreateMLCEngine(
      selected,
      {
        initProgressCallback: (report: any) => {
          let percent = 0;
          if (report.progress) percent = Math.round(report.progress * 100);
          const text = report.text || 'Descargando recursos...';
          setLocalModelState(s => ({ ...s, progress: { percent, text }, modelId: selected }));
        },
  // configuración por defecto
      }
    );

    setLocalModelState(s => ({ ...s, loaded: true, progress: { percent: 100, text: 'Modelo listo' }, modelId: selected }));
  }, []);

  const unloadLocalModel = useCallback(() => {
    try {
      if (engineRef.current?.unload) {
        engineRef.current.unload();
      }
    } catch {}
    engineRef.current = null;
    setLocalModelState({ loaded: false, modelId: undefined, progress: null, supported: 'gpu' in navigator });
  }, []);

  // Generar texto usando Web AI o fallback
  const generateText = useCallback(async (prompt: string): Promise<string> => {
    try {
      // 0. Intentar WebLLM si está cargado
      if (engineRef.current?.chat?.completions) {
        const messages = [
          { role: 'system', content: 'Eres un asistente útil y conciso.' },
          { role: 'user', content: prompt }
        ];
        const out = await engineRef.current.chat.completions.create({
          messages,
          temperature: 0.7,
          stream: false
        });
        const content = out?.choices?.[0]?.message?.content;
        if (typeof content === 'string') return content;
        if (Array.isArray(content)) return content.map((c: any) => c?.text ?? '').join('');
      }
      // 1. Intentar Web AI nativa primero (si está disponible)
      if (sessionRef.current) {
        return await sessionRef.current.prompt(prompt);
      }
      
      // 2. Usar Transformers.js como método principal
      try {
        const { pipeline } = await import('@xenova/transformers');
        const generator = await pipeline('text-generation', 'Xenova/distilgpt2', {
          revision: 'main',
        });
        
        const result = await generator(prompt, { 
          max_length: prompt.length + 50,
          temperature: 0.7,
          do_sample: true,
          num_return_sequences: 1,
          pad_token_id: 50256
        }) as any;
        
        let generatedText = result?.[0]?.generated_text || prompt;
        // Limpiar el texto generado
        if (generatedText.startsWith(prompt)) {
          generatedText = generatedText.substring(prompt.length).trim();
        }
        
        return generatedText || `Continuación: ${prompt}...`;
      } catch (transformersError) {
        console.warn('Transformers.js no disponible:', transformersError);
        
        // 3. Fallback a Hugging Face API (requiere internet)
        try {
          const response = await fetch('https://api-inference.huggingface.co/models/gpt2', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              inputs: prompt,
              parameters: {
                max_length: prompt.length + 50,
                temperature: 0.7,
                return_full_text: false
              }
            })
          });
          
          if (response.ok) {
            const data = await response.json();
            return data[0]?.generated_text || prompt;
          }
        } catch (apiError) {
          console.warn('Hugging Face API no disponible:', apiError);
        }
        
        // 4. Fallback final: generación template-based
        const templates = [
          `En relación a "${prompt}", es importante considerar varios aspectos clave...`,
          `Basándome en "${prompt}", puedo sugerir que...`,
          `Analizando "${prompt}", encontramos que...`,
          `Respecto a "${prompt}", la evidencia indica que...`
        ];
        return templates[Math.floor(Math.random() * templates.length)];
      }
    } catch (error) {
      console.error('Error generando texto:', error);
      return `Error al procesar: "${prompt}". Por favor, inténtalo de nuevo.`;
    }
  }, []);

  // Streaming con WebLLM si disponible
  const generateTextStream = useCallback(async (prompt: string, onToken: (chunk: string) => void): Promise<string> => {
    // Si no hay engine o no soporta stream, delega a generateText normal
    if (!engineRef.current?.chat?.completions) {
      const full = await generateText(prompt);
      onToken(full);
      return full;
    }
    const messages = [
      { role: 'system', content: 'Eres un asistente útil y conciso.' },
      { role: 'user', content: prompt }
    ];
    let fullText = '';
    const stream = await engineRef.current.chat.completions.create({ messages, temperature: 0.7, stream: true });
    for await (const chunk of stream) {
      const delta = chunk?.choices?.[0]?.delta?.content;
      const text = typeof delta === 'string' ? delta : Array.isArray(delta) ? delta.map((c: any) => c?.text ?? '').join('') : '';
      if (text) {
        fullText += text;
        onToken(text);
      }
    }
    return fullText;
  }, [generateText]);

  // Resumir texto usando Web Summarization API
  const summarizeText = useCallback(async (
    text: string, 
    type: 'tl;dr' | 'key-points' | 'teaser' = 'tl;dr'
  ): Promise<string> => {
    try {
      if (window.summarizer?.capabilities) {
        const capabilities = await window.summarizer.capabilities();
        if (capabilities.available === 'readily') {
          if (!summarizerRef.current) {
            summarizerRef.current = await window.summarizer.create({
              type,
              format: 'plain-text',
              length: 'medium'
            });
          }
          return await summarizerRef.current.summarize(text);
        }
      }
      
      // Fallback: resumen simple
      const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const summary = sentences.slice(0, Math.min(3, Math.ceil(sentences.length / 3)));
      return summary.join('. ') + '.';
    } catch (error) {
      console.error('Error resumiendo texto:', error);
      return text.substring(0, 100) + '...';
    }
  }, []);

  // Análisis de sentimientos usando WebLLM si está cargado, si no Transformers.js, si no fallback
  const analyzeSentiment = useCallback(async (text: string): Promise<{ label: string; score: number }> => {
    // 1. WebLLM (modelo local, WebGPU)
    if (engineRef.current?.chat?.completions) {
      // prompt de análisis de sentimientos
      const messages = [
        { role: 'system', content: 'Eres un analizador de sentimientos. Devuelve solo una palabra: POSITIVE, NEGATIVE o NEUTRAL, y un score entre 0 y 1. Ejemplo: POSITIVE 0.92' },
        { role: 'user', content: `Analiza el sentimiento del siguiente texto y responde solo con el formato: <LABEL> <SCORE>\nTexto: ${text}` }
      ];
      const out = await engineRef.current.chat.completions.create({ messages, temperature: 0.0, stream: false });
      const content = out?.choices?.[0]?.message?.content?.trim() || '';
      const match = content.match(/(POSITIVE|NEGATIVE|NEUTRAL)\s+([0-9.]+)/i);
      if (match) {
        return { label: match[1].toUpperCase(), score: Math.max(0, Math.min(1, parseFloat(match[2]))) };
      }
      // fallback si el modelo no responde bien
    }
    // 2. Transformers.js
    try {
      const { pipeline } = await import('@xenova/transformers');
      const classifier = await pipeline('sentiment-analysis', 'Xenova/distilbert-base-uncased-finetuned-sst-2-english');
      const result = await classifier(text) as any;
      const output = Array.isArray(result) ? result[0] : result;
      return { 
        label: output.label || 'NEUTRAL', 
        score: Math.round((output.score || 0.5) * 100) / 100 
      };
    } catch (transformersError) {
      console.warn('Transformers.js sentiment analysis no disponible:', transformersError);
      // 3. Fallback simple
      return { label: 'NEUTRAL', score: 0.5 };
    }
  }, []);

  // ================== TEXTO Y EMOJIS ==================
  // ================== EMOJIS CREATIVOS ==================
  // Genera un emoji creativo usando WebLLM si está cargado, si no heurística local
  const creativeEmoji = useCallback(async (text: string): Promise<string> => {
    if (engineRef.current?.chat?.completions) {
      const messages = [
        { role: 'system', content: 'Eres un generador de emojis. Dado un texto, responde solo con el emoji más representativo (máximo 2 emojis, sin explicación). Si no hay uno claro, usa 🤔.' },
        { role: 'user', content: `Texto: ${text}` }
      ];
      const out = await engineRef.current.chat.completions.create({ messages, temperature: 0.2, stream: false });
      const content = out?.choices?.[0]?.message?.content?.trim() || '';
      // Extraer solo el/los emojis
      const emoji = content.match(/\p{Emoji}+/gu)?.[0] || content.replace(/[^\p{Emoji}]/gu, '').slice(0,2) || '🤔';
      return emoji;
    }
    // Fallback heurístico local
    const emojis = ['😊','😢','😡','❤️','😂','😮','😎','🍽️','☕','🎵','💻','💰','🌧️','☀️','🤔','🔥','🎉','🚀','📚','🧠','👾','🐱','🐶','🌈','🌍','🦄','🍕','🎨','🏆','⚡','🦾','🧑‍💻','📱','🧩','🛠️','🎲','🎮','🧘','🏖️','🌌','🦋','🌻','🍀','🌵','🌊','🌋','🌠','🌕','🌑','🌟','🌙','🌞','🌬️','🌪️','🌫️','🌦️','🌤️','🌥️','🌧️','⛈️','🌩️','🌨️','❄️','☃️','⛄'];
    // Selección pseudoaleatoria basada en hash del texto
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = text.charCodeAt(i) + ((hash << 5) - hash);
    return emojis[Math.abs(hash) % emojis.length];
  }, []);

  const translateText = useCallback(async (text: string, targetLang: string): Promise<string> => {
    try {
      if (window.translation?.canTranslate) {
        const available = await window.translation.canTranslate({
          sourceLanguage: 'auto',
          targetLanguage: targetLang
        });
        
        if (available === 'readily') {
          if (!translatorRef.current) {
            translatorRef.current = await window.translation.createTranslator({
              sourceLanguage: 'auto',
              targetLanguage: targetLang
            });
          }
          return await translatorRef.current.translate(text);
        }
      }
      
      // Fallback: API externa
      const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=auto|${targetLang}`);
      const data = await response.json();
      return data.responseData?.translatedText || `${text} [translated to ${targetLang}]`;
    } catch (error) {
      // Fallback: simulación
      await new Promise(res => setTimeout(res, 300));
      return `${text} [translated to ${targetLang}]`;
    }
  }, []);

  // ================== SPEECH APIs ==================
  const speakText = useCallback(async (text: string, options: SpeechSynthesisUtteranceOptions = {}): Promise<void> => {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech Synthesis not supported');
      return;
    }

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = options.rate || 1;
      utterance.pitch = options.pitch || 1;
      utterance.volume = options.volume || 1;
      utterance.lang = options.lang || 'es-ES';
      
      utterance.onend = () => resolve();
      utterance.onerror = (event) => reject(new Error(event.error));
      
      speechSynthesis.speak(utterance);
    });
  }, []);

  const startListening = useCallback((onResult: (text: string) => void, onError?: (error: string) => void) => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      onError?.('Speech Recognition not supported in this browser');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    if (recognitionRef.current) {
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'es-ES';

      recognitionRef.current.onresult = (event: any) => {
        const lastResult = event.results[event.results.length - 1];
        if (lastResult.isFinal) {
          onResult(lastResult[0].transcript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        onError?.(event.error);
      };

      recognitionRef.current.start();
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
  }, []);

  // ================== ANÁLISIS DE TEXTO ==================
  const analyzeText = useCallback((text: string): TextAnalysis => {
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    // Análisis de sentimiento básico
    const positiveWords = ['bueno', 'excelente', 'fantástico', 'genial', 'amor', 'feliz', 'increíble'];
    const negativeWords = ['malo', 'terrible', 'horrible', 'odio', 'triste', 'molesto', 'furioso'];
    
    const positiveCount = positiveWords.reduce((count, word) => 
      count + (text.toLowerCase().includes(word) ? 1 : 0), 0);
    const negativeCount = negativeWords.reduce((count, word) => 
      count + (text.toLowerCase().includes(word) ? 1 : 0), 0);
    
    let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';
    if (positiveCount > negativeCount) sentiment = 'positive';
    else if (negativeCount > positiveCount) sentiment = 'negative';
    
    // Puntuación de legibilidad (Flesch simplificado)
    const avgWordsPerSentence = sentences.length > 0 ? words.length / sentences.length : 0;
    const avgSyllablesPerWord = words.reduce((total, word) => 
      total + Math.max(1, word.match(/[aeiouáéíóú]/gi)?.length || 1), 0) / words.length;
    
    const readabilityScore = Math.max(0, Math.min(100, 
      206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord)
    ));

    return {
      wordCount: words.length,
      characterCount: text.length,
      sentiment,
      readabilityScore: Math.round(readabilityScore),
      avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10
    };
  }, []);

  const extractKeywords = useCallback((text: string): string[] => {
    const stopWords = ['el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'es', 'se', 'no', 'te', 'lo', 'le', 'da', 'su', 'por', 'son', 'con', 'para', 'al', 'una', 'del', 'los', 'si', 'me', 'ha', 'mi', 'sus', 'le', 'ya', 'o', 'fue', 'esta', 'entre', 'cuando', 'todo', 'esta', 'ser', 'son', 'dos', 'también', 'was', 'the', 'and', 'or', 'but'];
    
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3 && !stopWords.includes(word));
    
    const frequency: Record<string, number> = {};
    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });
    
    return Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  }, []);

  // ================== UTILIDADES VISUALES ==================
  const generateColor = useCallback((text: string): string => {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const hue = Math.abs(hash) % 360;
    const saturation = 70 + (Math.abs(hash) % 30);
    const lightness = 50 + (Math.abs(hash) % 20);
    
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }, []);

  const detectLanguage = useCallback(async (text: string): Promise<string> => {
    const patterns = {
      'es': /\b(el|la|que|de|es|y|a|en|un|ser|se|no|te|lo|le)\b/g,
      'en': /\b(the|and|or|but|is|are|was|were|have|has|had)\b/g,
      'fr': /\b(le|la|et|ou|est|sont|était|ont|avoir|être)\b/g,
      'de': /\b(der|die|das|und|oder|ist|sind|war|haben|sein)\b/g,
      'pt': /\b(o|a|que|de|é|e|em|um|ser|se|não|te|lo|lhe)\b/g
    };
    
    let maxMatches = 0;
    let detectedLang = 'unknown';
    
    for (const [lang, pattern] of Object.entries(patterns)) {
      const matches = (text.toLowerCase().match(pattern) || []).length;
      if (matches > maxMatches) {
        maxMatches = matches;
        detectedLang = lang;
      }
    }
    
    return detectedLang;
  }, []);

  // ================== WEB APIs AVANZADAS ==================
  const captureScreen = useCallback(async (): Promise<string | null> => {
    try {
      if ('mediaDevices' in navigator && 'getDisplayMedia' in navigator.mediaDevices) {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const video = document.createElement('video');
        video.srcObject = stream;
        video.play();
        
        return new Promise((resolve) => {
          video.onloadedmetadata = () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(video, 0, 0);
            
            stream.getTracks().forEach(track => track.stop());
            resolve(canvas.toDataURL('image/png'));
          };
        });
      }
    } catch (error) {
      console.warn('Screen capture not supported or denied');
    }
    return null;
  }, []);

  const vibrate = useCallback((pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }, []);

  const getDeviceInfo = useCallback((): DeviceInfo => {
    const nav = navigator;
    return {
      userAgent: nav.userAgent,
      language: nav.language,
      platform: nav.platform,
      cookieEnabled: nav.cookieEnabled,
      onLine: nav.onLine,
      memoryInfo: (nav as any).deviceMemory ? {
        deviceMemory: (nav as any).deviceMemory,
        jsHeapSizeLimit: (performance as any).memory?.jsHeapSizeLimit,
        totalJSHeapSize: (performance as any).memory?.totalJSHeapSize,
        usedJSHeapSize: (performance as any).memory?.usedJSHeapSize
      } : undefined
    };
  }, []);

  // Verificar capacidades del navegador de manera más detallada
  const [capabilitiesDetails, setCapabilitiesDetails] = useState<{
    webAI: { available: boolean; method: string };
    translation: { available: boolean; method: string };
    summarization: { available: boolean; method: string };
    speech: { available: boolean; method: string };
    transformers: { available: boolean; method: string };
    huggingface: { available: boolean; method: string };
  }>({
    webAI: { available: false, method: 'No disponible' },
    translation: { available: false, method: 'MyMemory API' },
    summarization: { available: false, method: 'Algoritmo local' },
    speech: { available: false, method: 'No soportado' },
    transformers: { available: true, method: 'Transformers.js (loading...)' },
    huggingface: { available: navigator.onLine, method: navigator.onLine ? 'Hugging Face API' : 'Sin conexión' }
  });

  // Función para verificar capacidades en detalle
  const checkDetailedCapabilities = useCallback(async () => {
    const details = { ...capabilitiesDetails };
    
    // Verificar Web AI
    details.webAI = {
      available: !!window.ai,
  method: window.ai ? 'Chrome Gemini Nano' : 'No disponible (Edge/Chrome estable)'
    };
    
    // Verificar Translation API
    details.translation = {
      available: !!window.translation,
      method: window.translation ? 'Web Translation API nativa' : 'MyMemory API (online)'
    };
    
    // Verificar Summarization API
    details.summarization = {
      available: !!window.summarizer,
      method: window.summarizer ? 'Web Summarization API nativa' : 'Algoritmo extractivo local'
    };
    
    // Verificar Speech APIs
    const speechAvailable = !!(window.SpeechRecognition || window.webkitSpeechRecognition) && !!window.speechSynthesis;
    details.speech = {
      available: speechAvailable,
      method: speechAvailable ? 'Web Speech API nativa' : 'No soportado en este navegador'
    };
    
    // Verificar Transformers.js
    try {
      await import('@xenova/transformers');
      details.transformers = {
        available: true,
        method: 'Transformers.js (ML local en navegador)'
      };
    } catch {
      details.transformers = {
        available: false,
        method: 'Error cargando Transformers.js'
      };
    }
    
    // Verificar conexión a Hugging Face
    details.huggingface = {
      available: navigator.onLine,
      method: navigator.onLine ? 'Hugging Face Inference API (gratuita)' : 'Sin conexión a internet'
    };
    
    setCapabilitiesDetails(details);
  }, []);

  // Inicializar verificación de capacidades
  useEffect(() => {
    checkDetailedCapabilities();
  }, [checkDetailedCapabilities]);

  const capabilities = {
    webAI: capabilitiesDetails.webAI.available,
  webgpu: typeof (navigator as any).gpu !== 'undefined',
  webllm: !!engineRef.current,
    translation: capabilitiesDetails.translation.available || navigator.onLine,
    summarization: capabilitiesDetails.summarization.available || true, // Siempre disponible con fallback
    speech: capabilitiesDetails.speech.available,
    transformers: capabilitiesDetails.transformers.available,
    huggingface: capabilitiesDetails.huggingface.available
  };

  const contextValue: AIContextType = {
    generateText,
  generateTextStream,
  creativeEmoji,
    translateText,
    detectLanguage,
    summarizeText,
    speakText,
    startListening,
    stopListening,
    analyzeSentiment,
    analyzeText,
    extractKeywords,
    generateColor,
    captureScreen,
    vibrate,
    getDeviceInfo,
  loadLocalModel,
  unloadLocalModel,
  localModel: localModelState,
    capabilities,
    capabilitiesDetails
  };

  console.log("AIProvider value:", contextValue);

  // Inicializar Web AI al montar
  initializeWebAI();

  return <AIContext.Provider value={contextValue}>{children}</AIContext.Provider>;
}

export const useAI = () => {
  console.log("useAI hook llamado");
  const context = useContext(AIContext);
  console.log("useAI context:", context);
  if (!context) throw new Error("useAI must be used within AIProvider");
  return context;
};
