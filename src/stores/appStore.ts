import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppStatus, HistoryItem, PromptTemplate, APIConfig } from '../types';
import { DEFAULT_TEMPLATE, DEFAULT_API_CONFIG } from '../types';

// 兼容性 UUID 生成（支持 Safari 隐私模式）
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // 降级方案
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

interface AppState {
  // Status
  status: AppStatus;
  setStatus: (status: AppStatus) => void;

  // Text
  rawText: string;
  optimizedPrompt: string;
  setRawText: (text: string) => void;
  setOptimizedPrompt: (prompt: string) => void;

  // Panels
  historyPanelOpen: boolean;
  settingsPanelOpen: boolean;
  setHistoryPanelOpen: (open: boolean) => void;
  setSettingsPanelOpen: (open: boolean) => void;

  // Split Pane
  splitRatio: number;
  setSplitRatio: (ratio: number) => void;

  // API Config
  apiConfig: APIConfig;
  setApiConfig: (config: APIConfig) => void;

  // Templates
  templates: PromptTemplate[];
  activeTemplateId: string;
  setActiveTemplateId: (id: string) => void;
  addTemplate: (template: PromptTemplate) => void;
  updateTemplate: (id: string, template: Partial<PromptTemplate>) => void;
  deleteTemplate: (id: string) => void;

  // History
  history: HistoryItem[];
  addToHistory: (item: Omit<HistoryItem, 'id' | 'createdAt'>) => void;
  deleteFromHistory: (id: string) => void;
  loadFromHistory: (id: string) => void;

  // Reset
  resetCurrent: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Status
      status: 'idle',
      setStatus: (status) => set({ status }),

      // Text
      rawText: '',
      optimizedPrompt: '',
      setRawText: (text) => set({ rawText: text }),
      setOptimizedPrompt: (prompt) => set({ optimizedPrompt: prompt }),

      // Panels
      historyPanelOpen: false,
      settingsPanelOpen: false,
      setHistoryPanelOpen: (open) => set({ historyPanelOpen: open, settingsPanelOpen: false }),
      setSettingsPanelOpen: (open) => set({ settingsPanelOpen: open, historyPanelOpen: false }),

      // Split Pane
      splitRatio: 50,
      setSplitRatio: (ratio) => set({ splitRatio: Math.max(20, Math.min(80, ratio)) }),

      // API Config
      apiConfig: DEFAULT_API_CONFIG,
      setApiConfig: (config) => set({ apiConfig: config }),

      // Templates
      templates: [DEFAULT_TEMPLATE],
      activeTemplateId: 'default',
      setActiveTemplateId: (id) => set({ activeTemplateId: id }),
      addTemplate: (template) => set((state) => ({
        templates: [...state.templates, template]
      })),
      updateTemplate: (id, updates) => set((state) => ({
        templates: state.templates.map((t) =>
          t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
        )
      })),
      deleteTemplate: (id) => set((state) => ({
        templates: state.templates.filter((t) => t.id !== id),
        activeTemplateId: state.activeTemplateId === id ? 'default' : state.activeTemplateId,
      })),

      // History
      history: [],
      addToHistory: (item) => set((state) => ({
        history: [
          { ...item, id: generateId(), createdAt: new Date().toISOString() },
          ...state.history,
        ].slice(0, 100), // Keep max 100 items
      })),
      deleteFromHistory: (id) => set((state) => ({
        history: state.history.filter((h) => h.id !== id)
      })),
      loadFromHistory: (id) => {
        const item = get().history.find((h) => h.id === id);
        if (item) {
          set({
            rawText: item.rawText,
            optimizedPrompt: item.optimizedPrompt,
            activeTemplateId: item.templateId,
            status: 'complete',
          });
        }
      },

      // Reset
      resetCurrent: () => set({
        rawText: '',
        optimizedPrompt: '',
        status: 'idle',
      }),
    }),
    {
      name: 'voice-prompt-storage',
      partialize: (state) => ({
        apiConfig: state.apiConfig,
        templates: state.templates,
        activeTemplateId: state.activeTemplateId,
        history: state.history,
        splitRatio: state.splitRatio,
      }),
    }
  )
);
