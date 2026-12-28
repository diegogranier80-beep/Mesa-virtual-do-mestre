// Ponte entre a pasta independente public/fichas e a aplicação da Mesa.
export function connectFichaBridge({ frame, onChanged, onBack } = {}) {
  const receive = (event) => {
    if (event.origin !== window.location.origin) return;
    if (frame?.contentWindow && event.source !== frame.contentWindow) return;
    if (event.data?.type === 'MVM_FICHA_CHANGED' || event.data?.type === 'MVM_SHEETS') onChanged?.(event.data);
    if (event.data?.type === 'MVM_BACK_TO_MESA') onBack?.();
  };
  window.addEventListener('message', receive);
  frame?.addEventListener('load', () => {
    frame.contentWindow?.postMessage({ type: 'MVM_REQUEST_SHEETS' }, window.location.origin);
  });
  return () => window.removeEventListener('message', receive);
}
