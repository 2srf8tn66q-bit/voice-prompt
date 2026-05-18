import { useCallback, useEffect, useRef } from 'react';
import { useAppStore } from '../stores/appStore';

// Web Speech API type declarations
interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export const useSpeechRecognition = () => {
  const status = useAppStore((state) => state.status);
  const setStatus = useAppStore((state) => state.setStatus);
  const setRawText = useAppStore((state) => state.setRawText);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const isControlPressed = useRef(false);

  // 追踪已处理的最终结果索引，避免重复
  const processedFinalIndexRef = useRef(0);
  // 累积的最终文本
  const accumulatedTextRef = useRef('');

  // 检查浏览器是否支持语音识别
  const isSupported = useCallback(() => {
    const win = window as typeof window & { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
    return !!(win.SpeechRecognition || win.webkitSpeechRecognition);
  }, []);

  const startRecording = useCallback(() => {
    if (status === 'recording') return;

    const win = window as typeof window & { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor };
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      console.error('Speech recognition not supported');
      setStatus('error');
      return;
    }

    // 重置状态
    processedFinalIndexRef.current = 0;
    accumulatedTextRef.current = useAppStore.getState().rawText;

    const recognition = new SpeechRecognitionCtor();

    // 关键配置：使用中文
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'zh-CN';

    recognition.onstart = () => {
      setStatus('recording');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      // 收集新的最终结果
      let newFinalText = '';

      // 从已处理的索引开始遍历，只处理新的最终结果
      for (let i = processedFinalIndexRef.current; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          // 去除首尾空格后添加
          const text = result[0]?.transcript?.trim() || '';
          if (text) {
            // 添加标点分隔
            if (accumulatedTextRef.current && !/[。！？.!?]$/.test(accumulatedTextRef.current)) {
              accumulatedTextRef.current += '。';
            }
            accumulatedTextRef.current += text;
            newFinalText += text;
          }
          processedFinalIndexRef.current = i + 1;
        }
      }

      // 如果有新的最终文本，更新状态
      if (newFinalText) {
        setRawText(accumulatedTextRef.current);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      // no-speech 是正常的，不需要处理
      if (event.error === 'no-speech') {
        return;
      }
      setStatus('error');
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      const currentStatus = useAppStore.getState().status;
      if (currentStatus === 'recording') {
        setStatus('recognizing');
      }
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [status, setStatus, setRawText]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  // Control key handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isTriggerKey = e.key === 'Control' || e.key === 'Meta';

      if (isTriggerKey && !e.repeat && status !== 'recording') {
        e.preventDefault();
        isControlPressed.current = true;
        startRecording();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const isTriggerKey = e.key === 'Control' || e.key === 'Meta';

      if (isTriggerKey && isControlPressed.current) {
        e.preventDefault();
        isControlPressed.current = false;
        stopRecording();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [startRecording, stopRecording, status]);

  return {
    isRecording: status === 'recording',
    isSupported,
    startRecording,
    stopRecording,
  };
};
