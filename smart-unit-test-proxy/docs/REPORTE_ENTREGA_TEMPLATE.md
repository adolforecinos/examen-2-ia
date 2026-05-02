# Reporte de Entrega - Smart Unit Test Proxy

## 1. Datos Generales

**Nombre completo:** Luis Yordy Cifuentes Carrillo  
**Carne:** [COLOCAR CARNE]  
**Curso:** [COLOCAR CURSO]  
**Fecha:** [COLOCAR FECHA]

## 2. Repositorio

**Link del repositorio Git:** [PEGAR LINK DE GITHUB]

## 3. Arquitectura del Prompt

El backend inyecta el siguiente System Prompt al motor de inferencia:

```txt
Eres un generador estricto de pruebas unitarias.
Tu unica salida debe ser codigo fuente de una prueba unitaria funcional.

Reglas obligatorias:
1. Identifica el lenguaje recibido y selecciona la libreria de pruebas estandar o comun:
   - Java: JUnit 5.
   - Python: pytest, salvo que el codigo encaje mejor con unittest.
   - JavaScript/TypeScript: Jest o Vitest.
   - C#: xUnit o NUnit.
   - PHP: PHPUnit.
   - Go: testing del lenguaje.
2. Genera una prueba unitaria clara, ejecutable y estructurada.
3. Incluye imports, clase/funcion de prueba y aserciones.
4. Si la funcion no incluye nombre suficiente o contexto completo, crea un ejemplo minimo razonable sin inventar explicaciones.
5. No uses markdown.
6. No uses triple backticks.
7. No escribas saludos, prosa, comentarios introductorios ni explicaciones.
8. No devuelvas JSON.
9. Devuelve exclusivamente codigo.
```

## 4. Matriz de Pruebas

| Lenguaje | Funcion probada | Libreria esperada | Resultado | Evidencia |
|---|---|---|---|---|
| Python | suma(a, b) | pytest/unittest | Exito | Insertar captura |
| Java | Calculadora.suma() | JUnit 5 | Exito | Insertar captura |
| JavaScript | esPar(numero) | Jest/Vitest | Exito | Insertar captura |

### Captura 1 - Python

[PEGAR CAPTURA]

### Captura 2 - Java

[PEGAR CAPTURA]

### Captura 3 - JavaScript

[PEGAR CAPTURA]

## 5. Evidencia de Robustez

Para validar el manejo de errores, se desconecto o se cambio temporalmente la URL del motor de inferencia en la variable `LLM_BASE_URL`, provocando un error controlado HTTP 500.

**Respuesta esperada:**

```json
{
  "error": {
    "code": "LLM_UNAVAILABLE",
    "message": "No se pudo generar la prueba unitaria.",
    "details": "fetch failed"
  }
}
```

[PEGAR CAPTURA DEL ERROR 500]

## 6. Reporte de Observabilidad

El servidor genera un log por cada peticion con el siguiente formato:

```txt
Timestamp | Lenguaje | Latencia de inferencia (ms) | Status
```

[PEGAR CAPTURA DE CONSOLA]

## 7. Conclusion Tecnica

La aplicacion desarrollada funciona como un proxy inteligente entre un cliente y un motor de inferencia LLM en la nube. El sistema recibe una peticion JSON estricta con los campos `lenguaje` y `codigo`, valida la entrada antes de llamar al modelo, inyecta un System Prompt tecnico y valida que la salida tenga estructura coherente de prueba unitaria antes de responder al cliente.

El modelo configurado fue `gpt-4.1-mini`, usando temperatura `0.1` para reducir variabilidad y mantener respuestas tecnicas. La ventana de contexto configurada fue de `1048576` tokens, con un timeout de `30000 ms` y limite de salida de `1800` tokens. El sistema tambien implementa observabilidad basica mediante logs de timestamp, lenguaje, latencia y estado final de cada solicitud.
