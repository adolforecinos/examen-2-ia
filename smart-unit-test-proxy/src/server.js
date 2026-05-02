import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { SYSTEM_PROMPT, buildUserPrompt } from './prompt.js';
import { createErrorPayload } from './data.js';
import { runInference } from './llmClient.js';
import { logRequest } from './logger.js';
import { validateBody, validateContentType, validateGeneratedCode } from './validators.js';

const app = express();

app.use(cors());
app.use(express.json({ strict: true, limit: '64kb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'smart-unit-test-proxy' });
});

app.post('/api/unit-test', async (req, res) => {
  let lenguaje = 'N/A';
  let latencyMs = 0;
  let finalStatus = 'Fallo';

  try {
    const contentTypeValidation = validateContentType(req);
    if (!contentTypeValidation.ok) {
      return res.status(contentTypeValidation.status).json(createErrorPayload(contentTypeValidation));
    }

    const bodyValidation = validateBody(req.body);
    if (!bodyValidation.ok) {
      return res.status(bodyValidation.status).json(createErrorPayload(bodyValidation));
    }

    const payload = bodyValidation.payload;
    lenguaje = payload.lenguaje;

    const inference = await runInference({
      config: config.llm,
      systemPrompt: SYSTEM_PROMPT,
      userPrompt: buildUserPrompt(payload)
    });

    latencyMs = inference.latencyMs;

    const outputValidation = validateGeneratedCode({
      lenguaje: payload.lenguaje,
      code: inference.code
    });

    if (!outputValidation.ok) {
      return res.status(500).json(createErrorPayload({
        code: outputValidation.code,
        message: outputValidation.message,
        details: 'El modelo respondio, pero no paso la validacion de salida.'
      }));
    }

    finalStatus = 'Exito';
    return res.status(200).type('text/plain; charset=utf-8').send(outputValidation.code);
  } catch (error) {
    latencyMs = error.latencyMs || latencyMs;
    return res.status(500).json(createErrorPayload({
      code: error.code || 'INTERNAL_ERROR',
      message: 'No se pudo generar la prueba unitaria.',
      details: error.message
    }));
  } finally {
    logRequest({ lenguaje, latencyMs, status: finalStatus });
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json(createErrorPayload({
      code: 'INVALID_JSON',
      message: 'El body enviado no es JSON valido.',
      details: error.message
    }));
  }

  return res.status(500).json(createErrorPayload({
    code: 'UNHANDLED_ERROR',
    message: 'Error interno no controlado.',
    details: error.message
  }));
});

const server = app.listen(config.server.port, () => {
  console.log(`Smart Unit Test Proxy activo en http://localhost:${config.server.port}`);
  console.log(`Modelo configurado: ${config.llm.model} | Temperatura: ${config.llm.temperature} | Context Window: ${config.llm.contextWindow}`);
});

export { app, server };
