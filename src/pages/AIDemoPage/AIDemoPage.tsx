import { useState, type FC, useEffect, useRef } from "react";
import { Button } from "@components/ui/Button/Button";
import { useAI } from "../../app/providers/AIProvider";
import styles from "./AIDemoPage.module.css";

interface DemoSection {
  id: string;
  title: string;
  icon: string;
  description: string;
  examples: string[];
}

const AIDemoPage: FC = () => {
  const ai = useAI();
  
  // Estados principales
  const [currentSection, setCurrentSection] = useState('text-generation');
  const [inputText, setInputText] = useState("Escribe aquí un texto para probar las capacidades de IA...");
  const [results, setResults] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [conversation, setConversation] = useState<Array<{text: string; timestamp: Date; type: 'user' | 'ai'}>>([]);

  // Referencias
  const conversationRef = useRef<HTMLDivElement>(null);

  // Secciones de demo disponibles
  const demoSections: DemoSection[] = [
    {
      id: 'text-generation',
      title: 'Generación de Texto',
      icon: '✍️',
      description: 'Genera texto usando IA nativa del navegador o Transformers.js',
      examples: [
        'Escribe un poema sobre la tecnología',
        'Explica qué es la inteligencia artificial',
        'Crea una historia corta sobre el futuro'
      ]
    },
    {
      id: 'sentiment-analysis',
      title: 'Análisis de Sentimientos',
      icon: '💭',
      description: 'Analiza el tono emocional del texto',
      examples: [
        'Me siento muy feliz hoy!',
        'Estoy preocupado por el futuro',
        'Esta película es increíblemente aburrida'
      ]
    },
    {
      id: 'translation',
      title: 'Traducción',
      icon: '🌍',
      description: 'Traduce texto entre diferentes idiomas',
      examples: [
        'Hola, ¿cómo estás?',
        'La tecnología avanza muy rápido',
        'Me gusta programar en JavaScript'
      ]
    },
    {
      id: 'summarization',
      title: 'Resumen de Texto',
      icon: '📝',
      description: 'Crea resúmenes automáticos de textos largos',
      examples: [
        'La inteligencia artificial es una tecnología revolucionaria que está transformando múltiples sectores de la economía...',
        'Los navegadores modernos incluyen APIs avanzadas que permiten ejecutar modelos de ML directamente...'
      ]
    },
    {
      id: 'speech',
      title: 'APIs de Voz',
      icon: '🎤',
      description: 'Síntesis y reconocimiento de voz en tiempo real',
      examples: [
        'Prueba el reconocimiento de voz',
        'Escucha cómo suena este texto',
        'Convierte tu voz en texto'
      ]
    },
    {
      id: 'text-analysis',
      title: 'Análisis Completo',
      icon: '📊',
      description: 'Análisis profundo de texto con múltiples métricas',
      examples: [
        'Este es un texto para analizar completamente con todas las métricas disponibles.',
        'La programación es el arte de resolver problemas usando código.'
      ]
    },
    {
      id: 'web-apis',
      title: 'Web APIs Avanzadas',
      icon: '🌐',
      description: 'Demuestra capacidades del navegador',
      examples: [
        'Captura de pantalla',
        'Vibración en dispositivos móviles',
        'Información del dispositivo'
      ]
    }
  ];

  // Funciones auxiliares
  const setLoadingState = (key: string, value: boolean) => {
    setLoading(prev => ({ ...prev, [key]: value }));
  };

  const setResult = (key: string, value: any) => {
    setResults(prev => ({ ...prev, [key]: value }));
  };

  const addToConversation = (text: string, type: 'user' | 'ai') => {
    setConversation(prev => [...prev, { text, timestamp: new Date(), type }]);
    setTimeout(() => {
      conversationRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Handlers para cada sección
  const handleTextGeneration = async () => {
    setLoadingState('generate', true);
    addToConversation(inputText, 'user');
    try {
      // Informar qué método se está usando
      const method = ai.capabilities.webllm
        ? 'WebLLM (modelo local WebGPU)'
        : ai.capabilities.webAI
        ? 'Web AI nativa'
        : 'Transformers.js';
      addToConversation(`🔄 Generando con ${method}...`, 'ai');
      
      let result = '';
      if (ai.generateTextStream && ai.capabilities.webllm) {
        // Streaming si está disponible
        result = await ai.generateTextStream(inputText, (chunk) => {
          // ir agregando a la última respuesta
          setConversation(prev => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            if (last && last.type === 'ai' && last.text.startsWith('🔄 Generando')) {
              // reemplazar mensaje de estado por acumulación
              copy[copy.length - 1] = { ...last, text: chunk, timestamp: new Date(), type: 'ai' };
            } else {
              copy.push({ text: chunk, timestamp: new Date(), type: 'ai' });
            }
            return copy;
          });
        });
      } else {
        result = await ai.generateText(inputText);
      }
      setResult('generated', result);
      addToConversation(result, 'ai');
      
      // Agregar información adicional sobre el resultado
      const info = ai.capabilities.webllm
        ? '✨ Generado localmente con WebGPU (WebLLM)'
        : ai.capabilities.webAI 
        ? '✨ Generado con IA nativa del navegador'
        : '🧠 Generado con modelo Transformers.js local';
      addToConversation(info, 'ai');
    } catch (error) {
      console.error('Error:', error);
      addToConversation(`❌ Error generando texto: ${error instanceof Error ? error.message : 'Error desconocido'}`, 'ai');
    } finally {
      setLoadingState('generate', false);
    }
  };

  const handleSentimentAnalysis = async () => {
    setLoadingState('sentiment', true);
    try {
      // Análisis completo
  const sentiment = await ai.analyzeSentiment(inputText);
  const emoji = await ai.creativeEmoji(inputText);
      const color = ai.generateColor(inputText);
      const language = await ai.detectLanguage(inputText);
      const analysis = ai.analyzeText(inputText);
      
      setResult('sentiment', {
        sentiment,
        emoji,
        color,
        language,
        analysis,
        method: ai.capabilities.transformers ? 'Transformers.js' : 'Análisis local'
      });
      
      // Mostrar resumen en conversación
      const sentimentText = sentiment.label === 'POSITIVE' ? 'Positivo' : 
                           sentiment.label === 'NEGATIVE' ? 'Negativo' : 'Neutral';
      addToConversation(
        `📊 Análisis: ${sentimentText} (${Math.round(sentiment.score * 100)}%) ${emoji} | Idioma: ${language} | ${analysis.wordCount} palabras`,
        'ai'
      );
    } catch (error) {
      console.error('Error:', error);
      addToConversation(`❌ Error en análisis: ${error instanceof Error ? error.message : 'Error desconocido'}`, 'ai');
    } finally {
      setLoadingState('sentiment', false);
    }
  };

  const handleTranslation = async () => {
    setLoadingState('translate', true);
    try {
      const language = await ai.detectLanguage(inputText);
      const targetLang = language === 'es' ? 'en' : 'es';
      const translated = await ai.translateText(inputText, targetLang);
      
      setResult('language', language);
      setResult('translation', translated);
      setResult('targetLang', targetLang);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoadingState('translate', false);
    }
  };

  const handleSummarization = async () => {
    setLoadingState('summarize', true);
    try {
      const summary = await ai.summarizeText(inputText, 'tl;dr');
      const keyPoints = await ai.summarizeText(inputText, 'key-points');
      
      setResult('summary', summary);
      setResult('keyPoints', keyPoints);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoadingState('summarize', false);
    }
  };

  const handleTextAnalysis = () => {
    const analysis = ai.analyzeText(inputText);
    const keywords = ai.extractKeywords(inputText);
    
    setResult('analysis', analysis);
    setResult('keywords', keywords);
  };

  const handleSpeech = async (action: 'speak' | 'listen') => {
    if (action === 'speak') {
      setLoadingState('speak', true);
      try {
        await ai.speakText(inputText, { lang: 'es-ES', rate: 1, pitch: 1 });
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoadingState('speak', false);
      }
    } else {
      if (isListening) {
        ai.stopListening();
        setIsListening(false);
      } else {
        setIsListening(true);
        ai.startListening(
          (text) => {
            setTranscript(text);
            setInputText(text);
          },
          (error) => {
            console.error('Speech recognition error:', error);
            setIsListening(false);
          }
        );
      }
    }
  };

  const handleWebAPIs = async (action: 'vibrate' | 'capture' | 'device-info') => {
    switch (action) {
      case 'vibrate':
        ai.vibrate([100, 200, 100]);
        break;
      case 'capture':
        setLoadingState('capture', true);
        try {
          const screenshot = await ai.captureScreen();
          if (screenshot) {
            setResult('screenshot', screenshot);
          }
        } catch (error) {
          console.error('Error:', error);
        } finally {
          setLoadingState('capture', false);
        }
        break;
      case 'device-info':
        const deviceInfo = ai.getDeviceInfo();
        setResult('deviceInfo', deviceInfo);
        break;
    }
  };

  const loadExample = (example: string) => {
    setInputText(example);
  };

  const getCurrentSection = () => {
    return demoSections.find(section => section.id === currentSection);
  };

  // Efectos
  useEffect(() => {
    // Limpiar resultados cuando cambia la sección
    setResults({});
  }, [currentSection]);

  const currentSectionData = getCurrentSection();

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          🚀 AI Edge Demo - Laboratorio de IA
        </h1>
        <p className={styles.subtitle}>
          Explora las capacidades de IA nativa del navegador usando Web APIs y Transformers.js
        </p>
        
        {/* Indicadores de capacidades mejorados */}
        <div className={styles.capabilities}>
          {ai.capabilitiesDetails && Object.entries(ai.capabilitiesDetails).map(([key, info]) => {
            let icon = '';
            let description = '';
            
            switch(key) {
              case 'webAI':
                icon = '🤖';
                description = 'Web AI';
                break;
              case 'translation':
                icon = '🌐';
                description = 'Traducción';
                break;
              case 'summarization':
                icon = '📝';
                description = 'Resumen';
                break;
              case 'speech':
                icon = '🎤';
                description = 'Voz';
                break;
              case 'transformers':
                icon = '🧠';
                description = 'Transformers.js';
                break;
              case 'huggingface':
                icon = '🤗';
                description = 'Hugging Face';
                break;
            }
            
            return (
              <div 
                key={key} 
                className={`${styles.capability} ${info.available ? styles.available : styles.unavailable}`}
                title={info.method}
              >
                <span className={styles.capabilityIcon}>{icon}</span>
                <span className={styles.capabilityName}>{description}</span>
                <span className={styles.capabilityStatus}>{info.available ? '✓' : '✗'}</span>
                <span className={styles.capabilityMethod}>{info.method}</span>
              </div>
            );
          })}
        </div>
        
        {/* Información sobre métodos disponibles */}
        <div className={styles.methodsInfo}>
          <h4>🔧 Métodos de IA Disponibles:</h4>
          <div className={styles.methodsList}>
            {ai.capabilities.webgpu && (
              <span className={styles.methodTag}>WebGPU</span>
            )}
            {ai.capabilities.webllm && (
              <span className={styles.methodTag}>WebLLM (Local)</span>
            )}
            {ai.capabilitiesDetails?.transformers.available && (
              <span className={styles.methodTag}>Transformers.js (Local)</span>
            )}
            {ai.capabilitiesDetails?.huggingface.available && (
              <span className={styles.methodTag}>Hugging Face API (Online)</span>
            )}
            {ai.capabilitiesDetails?.webAI.available && (
              <span className={styles.methodTag}>Chrome Gemini Nano (Nativo)</span>
            )}
            <span className={styles.methodTag}>Algoritmos Locales (Fallback)</span>
          </div>
        </div>
        
        {/* Recomendaciones para mejorar capacidades */}
        {!ai.capabilitiesDetails?.webAI.available && (
          <div className={styles.recommendations}>
            <h4>💡 Recomendaciones para máximo rendimiento:</h4>
            <div className={styles.recList}>
              <div className={styles.recItem}>
                <strong>Para Web AI nativa:</strong> Chrome con IA nativa cuando esté disponible
              </div>
              <div className={styles.recItem}>
                <strong>Para modelos offline:</strong> WebLLM o Transformers.js (sin internet)
              </div>
              <div className={styles.recItem}>
                <strong>Para máxima variedad:</strong> Conexión a internet para Hugging Face API
              </div>
            </div>
          </div>
        )}
      </header>

      <div className={styles.demoLayout}>
        {/* Navegación lateral */}
        <nav className={styles.sidebar}>
          <h3>Secciones</h3>
          {demoSections.map(section => (
            <button
              key={section.id}
              className={`${styles.navButton} ${currentSection === section.id ? styles.active : ''}`}
              onClick={() => setCurrentSection(section.id)}
            >
              <span className={styles.navIcon}>{section.icon}</span>
              <span className={styles.navTitle}>{section.title}</span>
            </button>
          ))}
        </nav>

        {/* Contenido principal */}
        <main className={styles.mainContent}>
          {/* Panel de modelo local WebLLM */}
          <div className={styles.localModelPanel}>
            <div>
              <strong>Modelo local (WebGPU): </strong>
              {ai.localModel.loaded ? (
                <>
                  <span>Listo ({ai.localModel.modelId})</span>
                  <Button variant="ghost" onClick={ai.unloadLocalModel}>Descargar de memoria</Button>
                </>
              ) : (
                <>
                  <span>{ai.localModel.supported ? 'No cargado' : 'WebGPU no disponible en este navegador'}</span>
                  {ai.localModel.supported && (
                    <Button variant="secondary" onClick={() => ai.loadLocalModel?.()}>Cargar modelo</Button>
                  )}
                </>
              )}
            </div>
            {ai.localModel.progress && !ai.localModel.loaded && (
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${ai.localModel.progress.percent}%` }} />
                <span className={styles.progressText}>{ai.localModel.progress.text} ({ai.localModel.progress.percent}%)</span>
              </div>
            )}
          </div>

          {currentSectionData && (
            <>
              <div className={styles.sectionHeader}>
                <h2>
                  {currentSectionData.icon} {currentSectionData.title}
                </h2>
                <p>{currentSectionData.description}</p>
              </div>

              {/* Ejemplos rápidos */}
              <div className={styles.examples}>
                <h4>Ejemplos rápidos:</h4>
                <div className={styles.exampleButtons}>
                  {currentSectionData.examples.map((example, index) => (
                    <button
                      key={index}
                      className={styles.exampleButton}
                      onClick={() => loadExample(example)}
                    >
                      {example.length > 50 ? example.substring(0, 50) + '...' : example}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input de texto */}
              <div className={styles.inputSection}>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Escribe aquí tu texto..."
                  className={styles.textInput}
                  rows={4}
                />
              </div>

              {/* Controles específicos por sección */}
              <div className={styles.controls}>
                {renderSectionControls(currentSection, {
                  handleTextGeneration,
                  handleSentimentAnalysis,
                  handleTranslation,
                  handleSummarization,
                  handleTextAnalysis,
                  handleSpeech,
                  handleWebAPIs,
                  loading,
                  isListening
                })}
              </div>

              {/* Resultados */}
              <div className={styles.results}>
                {renderSectionResults(currentSection, results)}
              </div>
            </>
          )}
        </main>

        {/* Panel de conversación (solo para generación de texto) */}
        {currentSection === 'text-generation' && (
          <aside className={styles.conversationPanel}>
            <h3>💬 Conversación</h3>
            <div className={styles.conversation}>
              {conversation.map((message, index) => (
                <div 
                  key={index}
                  className={`${styles.message} ${styles[message.type]}`}
                >
                  <div className={styles.messageContent}>{message.text}</div>
                  <div className={styles.messageTime}>
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              ))}
              <div ref={conversationRef} />
            </div>
          </aside>
        )}
      </div>

      {/* Información adicional */}
      {transcript && (
        <div className={styles.transcript}>
          <strong>🎙️ Transcripción en vivo:</strong> {transcript}
        </div>
      )}
    </div>
  );
};

// Función para renderizar controles específicos de cada sección
function renderSectionControls(section: string, handlers: any) {
  const { loading, isListening } = handlers;

  switch (section) {
    case 'text-generation':
      return (
        <Button 
          variant="primary" 
          loading={loading.generate}
          onClick={handlers.handleTextGeneration}
        >
          ✍️ Generar Texto con IA
        </Button>
      );

    case 'sentiment-analysis':
      return (
        <Button 
          variant="secondary" 
          loading={loading.sentiment}
          onClick={handlers.handleSentimentAnalysis}
        >
          💭 Analizar Sentimiento
        </Button>
      );

    case 'translation':
      return (
        <Button 
          variant="ghost" 
          loading={loading.translate}
          onClick={handlers.handleTranslation}
        >
          🌍 Detectar y Traducir
        </Button>
      );

    case 'summarization':
      return (
        <Button 
          variant="primary" 
          loading={loading.summarize}
          onClick={handlers.handleSummarization}
        >
          📝 Crear Resumen
        </Button>
      );

    case 'text-analysis':
      return (
        <Button 
          variant="secondary"
          onClick={handlers.handleTextAnalysis}
        >
          📊 Análisis Completo
        </Button>
      );

    case 'speech':
      return (
        <div className={styles.speechControls}>
          <Button 
            variant="primary" 
            loading={loading.speak}
            onClick={() => handlers.handleSpeech('speak')}
          >
            🔊 Hablar Texto
          </Button>
          <Button 
            variant={isListening ? "danger" : "secondary"}
            onClick={() => handlers.handleSpeech('listen')}
          >
            {isListening ? "⏹️ Parar" : "🎙️ Escuchar"}
          </Button>
        </div>
      );

    case 'web-apis':
      return (
        <div className={styles.webApiControls}>
          <Button 
            variant="ghost" 
            onClick={() => handlers.handleWebAPIs('vibrate')}
          >
            📳 Vibrar
          </Button>
          <Button 
            variant="secondary" 
            loading={loading.capture}
            onClick={() => handlers.handleWebAPIs('capture')}
          >
            📸 Capturar
          </Button>
          <Button 
            variant="primary"
            onClick={() => handlers.handleWebAPIs('device-info')}
          >
            📱 Info Dispositivo
          </Button>
        </div>
      );

    default:
      return null;
  }
}

// Función para renderizar resultados específicos de cada sección
function renderSectionResults(section: string, results: any) {
  switch (section) {
    case 'text-generation':
      return results.generated && (
        <div className={styles.resultCard}>
          <h4>✨ Texto Generado:</h4>
          <p className={styles.generatedText}>{results.generated}</p>
        </div>
      );

    case 'sentiment-analysis':
      return (
        <>
          {results.sentiment && (
            <div className={styles.resultCard}>
              <h4>💭 Análisis de Sentimiento:</h4>
              <div className={styles.sentimentResult}>
                <div className={styles.sentimentLabel} style={{ color: results.color }}>
                  {results.emoji} {results.sentiment.label}
                </div>
                <div className={styles.sentimentScore}>
                  Confianza: {(results.sentiment.score * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          )}
        </>
      );

    case 'translation':
      return (
        <>
          {results.language && (
            <div className={styles.resultCard}>
              <h4>🔍 Idioma Detectado:</h4>
              <p>{results.language}</p>
            </div>
          )}
          {results.translation && (
            <div className={styles.resultCard}>
              <h4>🌍 Traducción ({results.targetLang}):</h4>
              <p className={styles.translationText}>{results.translation}</p>
            </div>
          )}
        </>
      );

    case 'summarization':
      return (
        <>
          {results.summary && (
            <div className={styles.resultCard}>
              <h4>📋 Resumen TL;DR:</h4>
              <p>{results.summary}</p>
            </div>
          )}
          {results.keyPoints && (
            <div className={styles.resultCard}>
              <h4>🔑 Puntos Clave:</h4>
              <p>{results.keyPoints}</p>
            </div>
          )}
        </>
      );

    case 'text-analysis':
      return (
        <>
          {results.analysis && (
            <div className={styles.resultCard}>
              <h4>📊 Análisis de Texto:</h4>
              <div className={styles.analysisGrid}>
                <div>Palabras: {results.analysis.wordCount}</div>
                <div>Caracteres: {results.analysis.characterCount}</div>
                <div>Sentimiento: {results.analysis.sentiment}</div>
                <div>Legibilidad: {results.analysis.readabilityScore}%</div>
                <div>Palabras/Oración: {results.analysis.avgWordsPerSentence}</div>
              </div>
            </div>
          )}
          {results.keywords && results.keywords.length > 0 && (
            <div className={styles.resultCard}>
              <h4>🏷️ Palabras Clave:</h4>
              <div className={styles.keywords}>
                {results.keywords.map((keyword: string, index: number) => (
                  <span key={index} className={styles.keyword}>
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      );

    case 'web-apis':
      return (
        <>
          {results.screenshot && (
            <div className={styles.resultCard}>
              <h4>📸 Captura de Pantalla:</h4>
              <img 
                src={results.screenshot} 
                alt="Screenshot" 
                className={styles.screenshot}
              />
            </div>
          )}
          {results.deviceInfo && (
            <div className={styles.resultCard}>
              <h4>📱 Información del Dispositivo:</h4>
              <div className={styles.deviceInfoGrid}>
                <div>Plataforma: {results.deviceInfo.platform}</div>
                <div>Idioma: {results.deviceInfo.language}</div>
                <div>En línea: {results.deviceInfo.onLine ? 'Sí' : 'No'}</div>
                <div>Cookies: {results.deviceInfo.cookieEnabled ? 'Habilitadas' : 'Deshabilitadas'}</div>
                {results.deviceInfo.memoryInfo && (
                  <div>Memoria: {results.deviceInfo.memoryInfo.deviceMemory}GB</div>
                )}
              </div>
            </div>
          )}
        </>
      );

    default:
      return null;
  }
}

export default AIDemoPage;
