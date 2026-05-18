export type AppStatus = 'idle' | 'recording' | 'recognizing' | 'processing' | 'complete' | 'error';

export interface HistoryItem {
  id: string;
  rawText: string;
  optimizedPrompt: string;
  templateId: string;
  createdAt: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  content: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface APIConfig {
  endpoint: string;
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export const DEFAULT_TEMPLATE: PromptTemplate = {
  id: 'default',
  name: '默认模板',
  content: `你是一个专业的 Prompt 优化助手。请将用户的语音转录内容整理成结构化的prompt。

要求：
1. 去除口语冗余和重复
2. 明确任务目标和边界
3. 补充必要的上下文和约束条件
4. 使用清晰的分层结构组织内容
5. 确保prompt可以直接被AI理解并执行

原始输入：
{input}

请输出整理后的prompt：`,
  isDefault: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_API_CONFIG: APIConfig = {
  endpoint: 'https://api.openai.com/v1/chat/completions',
  apiKey: '',
  model: 'gpt-4',
  temperature: 0.7,
  maxTokens: 2048,
};
