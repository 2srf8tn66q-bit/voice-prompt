import { useAppStore } from '../stores/appStore';
import { useState } from 'react';
import type { PromptTemplate } from '../types';

export default function SettingsPanel() {
  const { settingsPanelOpen, apiConfig, setApiConfig, templates, activeTemplateId, setActiveTemplateId, addTemplate, updateTemplate, deleteTemplate } = useAppStore();
  const [showApiKey, setShowApiKey] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');

  if (!settingsPanelOpen) return null;

  const handleAddTemplate = () => {
    if (!newTemplateName.trim()) return;
    const newTemplate: PromptTemplate = {
      id: crypto.randomUUID(),
      name: newTemplateName.trim(),
      content: templates.find(t => t.id === activeTemplateId)?.content || '',
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addTemplate(newTemplate);
    setActiveTemplateId(newTemplate.id);
    setNewTemplateName('');
  };

  const currentTemplate = templates.find(t => t.id === activeTemplateId);

  return (
    <div className="absolute top-16 right-4 w-[500px] max-h-[80vh] bg-surface-container-lowest rounded-xl shadow-xl shadow-on-surface/10 overflow-hidden z-50 border border-outline-variant/10">
      {/* Header */}
      <div className="flex items-center gap-4 p-4 border-b border-outline-variant/10">
        <button
          onClick={() => useAppStore.getState().setSettingsPanelOpen(false)}
          className="p-2 rounded-full hover:bg-surface-container-low transition-colors"
        >
          <span className="material-symbols-outlined text-on-surface-variant">arrow_back</span>
        </button>
        <h3 className="font-headline font-bold text-on-surface text-lg">设置</h3>
      </div>

      <div className="p-6 space-y-8 overflow-y-auto max-h-[calc(80vh-80px)] custom-scrollbar">
        {/* API Configuration */}
        <section className="space-y-4">
          <h4 className="font-headline font-bold text-on-surface">API 配置</h4>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-label text-on-surface-variant block mb-1">API 端点</label>
              <input
                type="text"
                value={apiConfig.endpoint}
                onChange={(e) => setApiConfig({ ...apiConfig, endpoint: e.target.value })}
                placeholder="https://api.openai.com/v1/chat/completions"
                className="w-full bg-surface-container-low border-0 ring-1 ring-outline-variant/20 focus:ring-2 focus:ring-primary rounded-lg px-4 py-2.5 font-mono text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-label text-on-surface-variant block mb-1">API 密钥</label>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  value={apiConfig.apiKey}
                  onChange={(e) => setApiConfig({ ...apiConfig, apiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full bg-surface-container-low border-0 ring-1 ring-outline-variant/20 focus:ring-2 focus:ring-primary rounded-lg px-4 py-2.5 font-mono text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary"
                >
                  <span className="material-symbols-outlined text-sm">
                    {showApiKey ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-label text-on-surface-variant block mb-1">模型</label>
                <input
                  type="text"
                  value={apiConfig.model}
                  onChange={(e) => setApiConfig({ ...apiConfig, model: e.target.value })}
                  placeholder="gpt-4"
                  className="w-full bg-surface-container-low border-0 ring-1 ring-outline-variant/20 focus:ring-2 focus:ring-primary rounded-lg px-4 py-2.5 font-mono text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-label text-on-surface-variant block mb-1">最大 Token</label>
                <input
                  type="number"
                  value={apiConfig.maxTokens}
                  onChange={(e) => setApiConfig({ ...apiConfig, maxTokens: parseInt(e.target.value) || 2048 })}
                  className="w-full bg-surface-container-low border-0 ring-1 ring-outline-variant/20 focus:ring-2 focus:ring-primary rounded-lg px-4 py-2.5 font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-label text-on-surface-variant">温度</label>
                <span className="font-mono text-sm font-bold text-primary">{apiConfig.temperature}</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={apiConfig.temperature}
                onChange={(e) => setApiConfig({ ...apiConfig, temperature: parseFloat(e.target.value) })}
                className="w-full h-2 rounded-lg bg-surface-container-high appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-label text-outline uppercase mt-1">
                <span>精准</span>
                <span>创意</span>
              </div>
            </div>
          </div>
        </section>

        {/* Template Configuration */}
        <section className="space-y-4">
          <h4 className="font-headline font-bold text-on-surface">Prompt 模板</h4>

          {/* Template List */}
          <div className="flex flex-wrap gap-2">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => setActiveTemplateId(template.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-label transition-colors ${
                  activeTemplateId === template.id
                    ? 'bg-primary text-white'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {template.name}
              </button>
            ))}
          </div>

          {/* Add Template */}
          <div className="flex gap-2">
            <input
              type="text"
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              placeholder="新模板名称"
              className="flex-1 bg-surface-container-low border-0 ring-1 ring-outline-variant/20 focus:ring-2 focus:ring-primary rounded-lg px-4 py-2 text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleAddTemplate()}
            />
            <button
              onClick={handleAddTemplate}
              className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              添加
            </button>
          </div>

          {/* Template Editor */}
          {currentTemplate && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-label text-on-surface-variant">模板内容</label>
                <div className="flex gap-1">
                  <span className="text-[10px] font-mono bg-surface-container px-1.5 py-0.5 rounded text-on-surface-variant">{'{input}'}</span>
                </div>
              </div>
              <textarea
                value={currentTemplate.content}
                onChange={(e) => updateTemplate(currentTemplate.id, { content: e.target.value })}
                rows={10}
                className="w-full bg-surface-container-low border-0 ring-1 ring-outline-variant/20 focus:ring-2 focus:ring-primary rounded-lg px-4 py-3 font-mono text-sm leading-relaxed resize-none"
              />
              {!currentTemplate.isDefault && (
                <button
                  onClick={() => {
                    deleteTemplate(currentTemplate.id);
                  }}
                  className="mt-2 text-xs text-error hover:underline"
                >
                  删除此模板
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Close button */}
      <button
        onClick={() => useAppStore.getState().setSettingsPanelOpen(false)}
        className="absolute top-14 right-4 p-1 rounded-full hover:bg-surface-container-low transition-colors"
      >
        <span className="material-symbols-outlined text-on-surface-variant text-sm">close</span>
      </button>
    </div>
  );
}
