import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { recordPageView } from '@/services/analyticsService';

export function PageViewTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/core')) return;
    void recordPageView(pathname);
  }, [pathname]);

  return null;
}
