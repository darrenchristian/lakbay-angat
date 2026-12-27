import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { DestinationMedia } from '@/types/tourism';
import { PhotoLightbox } from '@/components/PhotoLightbox';

interface LightboxContextValue {
  openLightbox: (items: DestinationMedia[], initialIndex?: number) => void;
  closeLightbox: () => void;
}

const LightboxContext = createContext<LightboxContextValue | null>(null);

export function LightboxProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<DestinationMedia[]>([]);
  const [initialIndex, setInitialIndex] = useState(0);

  const openLightbox = useCallback((nextItems: DestinationMedia[], startIndex = 0) => {
    if (!nextItems.length) return;
    setItems(nextItems);
    setInitialIndex(Math.max(0, Math.min(startIndex, nextItems.length - 1)));
    setIsOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <LightboxContext.Provider value={{ openLightbox, closeLightbox }}>
      {children}
      <PhotoLightbox
        items={items}
        initialIndex={initialIndex}
        isOpen={isOpen}
        onClose={closeLightbox}
      />
    </LightboxContext.Provider>
  );
}

export function useLightbox(): LightboxContextValue {
  const ctx = useContext(LightboxContext);
  if (!ctx) {
    throw new Error('useLightbox must be used inside <LightboxProvider>');
  }
  return ctx;
}
