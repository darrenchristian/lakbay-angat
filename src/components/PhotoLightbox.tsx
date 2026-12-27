import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { DestinationMedia } from '@/types/tourism';
import { useLanguage } from '@/context/LanguageContext';

interface PhotoLightboxProps {
  items: DestinationMedia[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
}

export function PhotoLightbox({ items, initialIndex, isOpen, onClose }: PhotoLightboxProps) {
  const { localize } = useLanguage();
  const [index, setIndex] = useState(initialIndex);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, items.length, onClose]);

  if (!items.length) return null;
  const current = items[index] ?? items[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#040B1F]/96 backdrop-blur-md p-3.5 sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={onClose}
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null || items.length <= 1) return;
            const delta = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
            if (delta > 50) setIndex((i) => (i - 1 + items.length) % items.length);
            if (delta < -50) setIndex((i) => (i + 1) % items.length);
            setTouchStartX(null);
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs font-bold tracking-widest uppercase px-3 py-1.5 rounded-full bg-white/10 text-[#F2D28B]">
              {index + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo viewer"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Image */}
          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}
                aria-label="Previous photo"
                className="absolute left-1 sm:left-4 z-10 w-11 h-11 rounded-full bg-[#0B2259]/85 hover:bg-[#0B2259] border border-white/20 text-white flex items-center justify-center shadow-lg cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <motion.img
              key={current.url}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
              src={current.url}
              alt={localize(current.alt)}
              className="max-h-[78svh] sm:max-h-[76vh] max-w-full object-contain rounded-xl shadow-2xl border border-white/10"
            />

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % items.length)}
                aria-label="Next photo"
                className="absolute right-1 sm:right-4 z-10 w-11 h-11 rounded-full bg-[#0B2259]/85 hover:bg-[#0B2259] border border-white/20 text-white flex items-center justify-center shadow-lg cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Caption */}
          <div className="text-center max-w-2xl mx-auto pb-1 space-y-1" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs sm:text-base text-white/92 font-medium leading-snug">
              {localize(current.caption)}
            </p>
            <p className="text-[10px] text-white/45 sm:hidden">
              {items.length > 1 ? 'Swipe left/right · ' : ''}Tap outside photo to close
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
