export type AppDataEntity = 'merchant' | 'transaction' | 'settlement';
export type ToastTone = 'success' | 'error';

interface DataChangedDetail {
  entity: AppDataEntity;
  timestamp: number;
}

interface ToastDetail {
  tone: ToastTone;
  message: string;
}

const dataChangedEventName = 'finflow:data-changed';
const toastEventName = 'finflow:toast';

export function emitDataChanged(entity: AppDataEntity) {
  window.dispatchEvent(
    new CustomEvent<DataChangedDetail>(dataChangedEventName, {
      detail: { entity, timestamp: Date.now() },
    }),
  );
}

export function onDataChanged(listener: (detail: DataChangedDetail) => void) {
  const handler = (event: Event) => {
    listener((event as CustomEvent<DataChangedDetail>).detail);
  };

  window.addEventListener(dataChangedEventName, handler);
  return () => window.removeEventListener(dataChangedEventName, handler);
}

export function emitToast(tone: ToastTone, message: string) {
  window.dispatchEvent(
    new CustomEvent<ToastDetail>(toastEventName, {
      detail: { tone, message },
    }),
  );
}

export function onToast(listener: (detail: ToastDetail) => void) {
  const handler = (event: Event) => {
    listener((event as CustomEvent<ToastDetail>).detail);
  };

  window.addEventListener(toastEventName, handler);
  return () => window.removeEventListener(toastEventName, handler);
}
