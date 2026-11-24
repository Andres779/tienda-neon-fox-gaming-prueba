const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

let credencialesBasicas = null;

export function establecerCredenciales(email, password) {
  credencialesBasicas = { email, password };
}

export function limpiarCredenciales() {
  credencialesBasicas = null;
}

export function tieneCredenciales() {
  return Boolean(credencialesBasicas);
}

export function obtenerCredenciales() {
  return credencialesBasicas;
}

export async function solicitar(ruta, opciones = {}) {
  const headers = new Headers(opciones.headers || {});
  if (opciones.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  if (credencialesBasicas) {
    const bytes = new TextEncoder().encode(`${credencialesBasicas.email}:${credencialesBasicas.password}`);
    const base64 = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
    headers.set(
      'Authorization',
      `Basic ${base64}`
    );
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers });
  } catch {
    throw new Error('No se pudo conectar con el backend. Comprueba que Spring Boot esté ejecutándose.');
  }

  const texto = respuesta.status === 204 ? '' : await respuesta.text();
  let datos = null;
  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = texto;
    }
  }

  if (!respuesta.ok) {
    if (respuesta.status === 401 || respuesta.status === 403) {
      throw new Error('Tu sesión expiró o no tienes permisos para realizar esta acción. Inicia sesión nuevamente.');
    }
    const mensaje = typeof datos === 'string'
      ? datos
      : datos?.message || datos?.detail || datos?.error || `La API respondió ${respuesta.status}.`;
    throw new Error(mensaje);
  }

  return datos;
}

export async function autenticar(email, password) {
  return solicitar('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export async function registrar(datos) {
  return solicitar('/api/v1/auth/registro', {
    method: 'POST',
    body: JSON.stringify(datos)
  });
}

