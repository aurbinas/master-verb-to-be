import { Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { isSpeechSupported, speakEnglish } from '../utils/speech';

interface AudioButtonProps {
  text: string;
  rate?: number;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function AudioButton({
  text,
  rate = 0.95,
  label = 'Escuchar pronunciación',
  compact = false,
  className = '',
}: AudioButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const [supported] = useState(() => isSpeechSupported());

  useEffect(() => {
    setSpeaking(false);
  }, [text]);

  const handlePlay = () => {
    if (!supported) return;
    speakEnglish(text, {
      rate,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      disabled={!supported}
      title={supported ? `${label}: "${text}"` : 'Audio no disponible en este navegador'}
      aria-label={`${label}: ${text}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 ${
        compact ? 'min-h-[40px] min-w-[40px] px-2.5 py-2 text-xs' : 'min-h-[40px] px-3.5 py-2 text-xs sm:text-sm'
      } ${
        speaking
          ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-45'
      } ${className}`}
    >
      <Volume2 className={`h-4 w-4 shrink-0 ${speaking ? 'scale-110' : ''}`} aria-hidden="true" />
      {!compact && <span>{speaking ? 'Escuchando...' : 'Escuchar'}</span>}
    </button>
  );
}
