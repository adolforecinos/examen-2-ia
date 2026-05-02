import { createInferenceRequest, createInferenceResult } from './data.js';

const buildHeaders = (apiKey) => {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
  return headers;
};

export const runInference = async ({ config, systemPrompt, userPrompt }) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);
  const startedAt = performance.now();

  const inferenceRequest = createInferenceRequest({
    model: config.model,
    temperature: config.temperature,
    maxTokens: config.maxTokens,
    systemPrompt,
    userPrompt
  });

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: buildHeaders(config.apiKey),
      body: JSON.stringify({
        model: inferenceRequest.model,
        temperature: inferenceRequest.temperature,
        max_tokens: inferenceRequest.maxTokens,
        messages: inferenceRequest.messages
      }),
      signal: controller.signal
    });

    const latencyMs = Math.round(performance.now() - startedAt);
    const responseText = await response.text();

    if (!response.ok) {
      throw Object.assign(new Error(`LLM HTTP ${response.status}: ${responseText.slice(0, 300)}`), {
        status: response.status,
        latencyMs
      });
    }

    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      throw Object.assign(new Error('El proveedor LLM devolvio una respuesta no JSON.'), { latencyMs });
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw Object.assign(new Error('El proveedor LLM no devolvio contenido util.'), { latencyMs });
    }

    return createInferenceResult({
      code: content,
      model: config.model,
      temperature: config.temperature,
      latencyMs
    });
  } catch (error) {
    const latencyMs = Math.round(performance.now() - startedAt);
    if (error.name === 'AbortError') {
      throw Object.assign(new Error(`Timeout de inferencia despues de ${config.timeoutMs} ms.`), {
        code: 'LLM_TIMEOUT',
        latencyMs
      });
    }

    throw Object.assign(error, {
      code: error.code || 'LLM_UNAVAILABLE',
      latencyMs: error.latencyMs || latencyMs
    });
  } finally {
    clearTimeout(timeout);
  }
};
