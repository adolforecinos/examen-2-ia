import { createInputPayload } from './data.js';

const REQUIRED_KEYS = ['lenguaje', 'codigo'];

export const validateContentType = (req) => {
  if (!req.is('application/json')) {
    return {
      ok: false,
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
      message: 'La peticion debe usar Content-Type: application/json.'
    };
  }
  return { ok: true };
};

export const validateBody = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_BODY',
      message: 'El body debe ser un objeto JSON valido.'
    };
  }

  const keys = Object.keys(body).sort();
  const expected = [...REQUIRED_KEYS].sort();
  const hasOnlyRequiredKeys = keys.length === expected.length && keys.every((key, index) => key === expected[index]);

  if (!hasOnlyRequiredKeys) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_SCHEMA',
      message: 'El JSON debe contener exclusivamente los campos lenguaje y codigo.'
    };
  }

  const { lenguaje, codigo } = body;
  if (typeof lenguaje !== 'string' || lenguaje.trim().length === 0) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_LANGUAGE',
      message: 'El campo lenguaje no puede estar vacio.'
    };
  }

  if (typeof codigo !== 'string' || codigo.trim().length === 0) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_CODE',
      message: 'El campo codigo no puede estar vacio.'
    };
  }

  return {
    ok: true,
    payload: createInputPayload({ lenguaje, codigo })
  };
};

export const normalizeModelCode = (rawText) => {
  const text = String(rawText || '').trim();

  const fencedMatch = text.match(/^```[a-zA-Z0-9_-]*\s*([\s\S]*?)\s*```$/);
  if (fencedMatch) return fencedMatch[1].trim();

  return text;
};

const LANGUAGE_PATTERNS = Object.freeze({
  java: [/@Test\b/, /org\.junit\.jupiter\.api/, /Assertions\./, /assertEquals\s*\(/],
  python: [/def\s+test_[a-zA-Z0-9_]*\s*\(/, /import\s+pytest/, /import\s+unittest/, /assert\s+.+/],
  javascript: [/describe\s*\(/, /test\s*\(/, /it\s*\(/, /expect\s*\(/],
  typescript: [/describe\s*\(/, /test\s*\(/, /it\s*\(/, /expect\s*\(/],
  csharp: [/\[Fact\]/, /\[Test\]/, /Assert\./],
  php: [/extends\s+TestCase/, /PHPUnit/, /assertEquals\s*\(/],
  go: [/func\s+Test[A-Z]/, /\*testing\.T/, /t\.Errorf\s*\(/]
});

const normalizeLanguageKey = (language) => {
  const value = String(language).toLowerCase();
  if (value.includes('java') && !value.includes('script')) return 'java';
  if (value.includes('python')) return 'python';
  if (value.includes('typescript')) return 'typescript';
  if (value.includes('javascript') || value.includes('node')) return 'javascript';
  if (value.includes('c#') || value.includes('csharp')) return 'csharp';
  if (value.includes('php')) return 'php';
  if (value.includes('go') || value.includes('golang')) return 'go';
  return 'generic';
};

export const validateGeneratedCode = ({ lenguaje, code }) => {
  const normalized = normalizeModelCode(code);

  if (!normalized || normalized.length < 20) {
    return {
      ok: false,
      code: 'MODEL_OUTPUT_TOO_SHORT',
      message: 'La respuesta del modelo esta vacia o es demasiado corta.'
    };
  }

  const forbiddenProse = /^(aqui|claro|por supuesto|here is|sure|este es|la prueba)/i;
  if (forbiddenProse.test(normalized) || normalized.includes('```')) {
    return {
      ok: false,
      code: 'MODEL_OUTPUT_HAS_PROSE',
      message: 'La respuesta contiene prosa o markdown, no solamente codigo.'
    };
  }

  const languageKey = normalizeLanguageKey(lenguaje);
  const patterns = LANGUAGE_PATTERNS[languageKey] || [/assert/i, /test/i, /expect/i, /Test/];
  const hasCoherentStructure = patterns.some((pattern) => pattern.test(normalized));

  if (!hasCoherentStructure) {
    return {
      ok: false,
      code: 'MODEL_OUTPUT_INVALID_CODE',
      message: 'La respuesta no contiene una estructura reconocible de prueba unitaria.'
    };
  }

  return { ok: true, code: normalized };
};
