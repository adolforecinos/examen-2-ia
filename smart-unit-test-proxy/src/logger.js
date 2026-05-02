export const logRequest = ({ lenguaje = 'N/A', latencyMs = 0, status = 'Fallo' }) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp} | ${lenguaje} | ${latencyMs} ms | ${status}`);
};
