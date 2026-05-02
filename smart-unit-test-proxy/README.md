# Smart Unit Test Proxy

Aplicacion backend que funciona como **Proxy Inteligente** entre un cliente y un motor LLM en la nube compatible con OpenAI. Recibe una funcion cruda y devuelve exclusivamente codigo de prueba unitaria.

## 1. Requisitos

- Node.js 18.18 o superior.
- Una API Key de un proveedor IA en la nube compatible con `/v1/chat/completions`.
- Postman, Insomnia o cURL para probar.

## 2. Instalacion

```bash
npm install
cp .env.example .env
```

En Windows PowerShell, si no tienes `cp`:

```powershell
Copy-Item .env.example .env
```

Luego edita `.env`:

```env
PORT=3000
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=tu_api_key_real
LLM_MODEL=gpt-4.1-mini
LLM_TEMPERATURE=0.1
LLM_CONTEXT_WINDOW=1048576
LLM_MAX_TOKENS=1800
LLM_TIMEOUT_MS=30000
```

> No subas `.env` a GitHub. Para eso existe `.gitignore`, porque publicar llaves privadas es una forma elegante de regalar dinero.

## 3. Ejecutar

```bash
npm run dev
```

Servidor:

```txt
http://localhost:3000
```

Endpoint principal:

```txt
POST /api/unit-test
```

## 4. Formato de entrada obligatorio

La aplicacion acepta exclusivamente JSON con estos dos campos:

```json
{
  "lenguaje": "Python",
  "codigo": "def suma(a, b):\n    return a + b"
}
```

Si mandas campos vacios, campos extra o un body invalido, el backend rechaza la peticion antes de llamar al modelo.

## 5. Probar con cURL

### Python

```bash
curl -X POST http://localhost:3000/api/unit-test \
  -H "Content-Type: application/json" \
  --data-binary @examples/python.json
```

### Java

```bash
curl -X POST http://localhost:3000/api/unit-test \
  -H "Content-Type: application/json" \
  --data-binary @examples/java.json
```

### JavaScript

```bash
curl -X POST http://localhost:3000/api/unit-test \
  -H "Content-Type: application/json" \
  --data-binary @examples/javascript.json
```

### Ejecutar las 3 pruebas de una vez

```bash
bash examples/curl-tests.sh
```

En Windows puedes abrir Git Bash o ejecutar cada curl individualmente.

## 6. Respuesta esperada

En exito, el servidor responde `text/plain` con solo codigo fuente de prueba unitaria.

Ejemplo conceptual:

```python
def test_suma():
    assert suma(2, 3) == 5
```

## 7. Manejo de errores

### Error de entrada

```json
{
  "error": {
    "code": "EMPTY_LANGUAGE",
    "message": "El campo lenguaje no puede estar vacio.",
    "details": null
  }
}
```

### Error HTTP 500 por modelo no disponible

Para evidenciarlo, apaga internet, borra temporalmente la API Key, o cambia `LLM_BASE_URL` por una URL falsa como:

```env
LLM_BASE_URL=http://localhost:9999/v1
```

Luego manda una prueba normal. Debe responder algo parecido a:

```json
{
  "error": {
    "code": "LLM_UNAVAILABLE",
    "message": "No se pudo generar la prueba unitaria.",
    "details": "fetch failed"
  }
}
```

## 8. Logs de observabilidad

Cada peticion imprime en consola:

```txt
Timestamp | Lenguaje | Latencia de inferencia (ms) | Status
```

Ejemplo:

```txt
2026-05-02T21:30:15.120Z | Python | 1450 ms | Exito
2026-05-02T21:31:02.804Z | Java | 0 ms | Fallo
```

## 9. Programacion Orientada a Datos (DOP)

El proyecto usa estructuras de datos inmutables con `Object.freeze()` y funciones puras para transportar informacion interna:

- `createInputPayload()`
- `createInferenceRequest()`
- `createInferenceResult()`
- `createErrorPayload()`

Archivos principales:

```txt
src/data.js
src/validators.js
src/prompt.js
src/llmClient.js
src/server.js
```

## 10. System Prompt usado

Esta en:

```txt
src/prompt.js
```

Tambien esta transcrito en:

```txt
docs/REPORTE_ENTREGA_TEMPLATE.md
```

## 11. Subir a GitHub

```bash
git init
git add .
git commit -m "Smart Unit Test Proxy"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/smart-unit-test-proxy.git
git push -u origin main
```

## 12. Que capturas tomar para el PDF

1. Captura de Postman/cURL con Python.
2. Captura de Postman/cURL con Java.
3. Captura de Postman/cURL con JavaScript.
4. Captura del error 500 al desconectar/cambiar el motor LLM.
5. Captura de la consola mostrando logs con timestamp, lenguaje, latencia y status.
6. Captura del repositorio GitHub abierto.

## 13. Datos tecnicos sugeridos para la conclusion

- Modelo: `gpt-4.1-mini`.
- Proveedor: IA en la nube compatible con OpenAI API.
- Temperatura: `0.1`, para respuestas tecnicas y deterministas.
- Context Window configurado: `1048576` tokens.
- Timeout: `30000 ms`.
- Max tokens de salida: `1800`.
