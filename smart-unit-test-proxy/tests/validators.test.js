import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBody, validateGeneratedCode } from '../src/validators.js';

test('rechaza body con campos extra', () => {
  const result = validateBody({ lenguaje: 'Python', codigo: 'def suma(a,b): return a+b', extra: true });
  assert.equal(result.ok, false);
  assert.equal(result.code, 'INVALID_SCHEMA');
});

test('acepta body correcto e inmuta payload', () => {
  const result = validateBody({ lenguaje: 'Python', codigo: 'def suma(a,b): return a+b' });
  assert.equal(result.ok, true);
  assert.equal(Object.isFrozen(result.payload), true);
});

test('valida estructura pytest', () => {
  const result = validateGeneratedCode({
    lenguaje: 'Python',
    code: 'from app import suma\n\ndef test_suma():\n    assert suma(2, 3) == 5'
  });
  assert.equal(result.ok, true);
});

test('rechaza prosa del modelo', () => {
  const result = validateGeneratedCode({
    lenguaje: 'JavaScript',
    code: 'Aqui tienes la prueba:\ntest("suma", () => expect(suma(1,2)).toBe(3));'
  });
  assert.equal(result.ok, false);
});
