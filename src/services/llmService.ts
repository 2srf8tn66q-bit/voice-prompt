import type { APIConfig } from '../types';

const createTimeoutController = (timeout: number = 60000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  return { controller, timeoutId };
};

export const callLLM = async (
  input: string,
  templateContent: string,
  apiConfig: APIConfig
): Promise<string> => {
  const { endpoint, apiKey, model, temperature, maxTokens } = apiConfig;

  if (!apiKey || !apiKey.trim()) {
    throw new Error('请先在设置中配置 API Key');
  }

  const formattedPrompt = templateContent.replace('{input}', input);
  const { controller, timeoutId } = createTimeoutController(60000);

  // 使用 Vercel Edge Function 代理，避免 CORS
  const proxyUrl = '/api/llm';

  let response: Response;
  try {
    response = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        endpoint,
        apiKey: apiKey.trim(),
        model: model || 'glm-4',
        messages: [{ role: 'user', content: formattedPrompt }],
        temperature: temperature ?? 0.7,
        max_tokens: maxTokens || 4096,
      }),
      signal: controller.signal,
    });
  } catch (networkError) {
    clearTimeout(timeoutId);
    const error = networkError as Error;
    if (error.name === 'AbortError') {
      throw new Error('请求超时。请检查网络连接。');
    }
    throw new Error(`网络错误: ${error.message}`);
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let errorMessage = `请求失败: ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.error?.message || errorData.error?.code || errorData.message || errorMessage;
    } catch {
      try {
        const errorText = await response.text();
        errorMessage = errorText || errorMessage;
      } catch {
        // ignore
      }
    }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  console.log('API Response:', JSON.stringify(data, null, 2));

  // 支持多种响应格式
  let content = '';

  // OpenAI / 智谱 / Kimi 格式
  if (data.choices?.[0]?.message?.content) {
    content = data.choices[0].message.content;
  }
  // 纯文本格式
  else if (data.choices?.[0]?.text) {
    content = data.choices[0].text;
  }
  // 其他格式
  else if (data.response) {
    content = data.response;
  }

  if (!content) {
    throw new Error('API 返回格式不支持: ' + JSON.stringify(data).slice(0, 200));
  }

  return content;
};
