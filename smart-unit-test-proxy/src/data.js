/**
 * Programacion Orientada a Datos (DOP)
 * Las funciones no mutan objetos. Cada estructura que viaja internamente se congela.
 */

export const deepFreeze = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
};

export const createInputPayload = ({ lenguaje, codigo }) =>
  deepFreeze({
    lenguaje: String(lenguaje).trim(),
    codigo: String(codigo).trim()
  });

export const createInferenceRequest = ({ model, temperature, maxTokens, systemPrompt, userPrompt }) =>
  deepFreeze({
    model,
    temperature,
    maxTokens,
    messages: [
      deepFreeze({ role: 'system', content: systemPrompt }),
      deepFreeze({ role: 'user', content: userPrompt })
    ]
  });

export const createInferenceResult = ({ code, model, temperature, latencyMs }) =>
  deepFreeze({ code, model, temperature, latencyMs });

export const createErrorPayload = ({ code, message, details = null }) =>
  deepFreeze({
    error: deepFreeze({ code, message, details })
  });
