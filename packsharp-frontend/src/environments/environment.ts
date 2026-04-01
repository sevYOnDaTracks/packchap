const hostname =
  typeof globalThis !== 'undefined' && 'location' in globalThis
    ? globalThis.location.hostname
    : 'localhost';

const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';

export const environment = {
  production: false,
  apiUrl: isLocalHost ? 'http://localhost:8080' : '/api'
};
