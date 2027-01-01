import { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CmsProvider, useCms } from '@/context/CmsContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { LightboxProvider } from '@/context/LightboxContext';
import { ScrollToTop } from '@/components/ScrollToTop';
import { PageViewTracker } from '@/components/PageViewTracker';
import { Navbar } from '@/components/Navbar';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { FloatingLeadershipCutout } from '@/components/FloatingLeadershipCutout';
import { Footer } from '@/components/Footer';
import { VideoTheaterModal } from '@/components/VideoTheaterModal';
import { HomePage } from '@/pages/HomePage';
import { DestinationsPage } from '@/pages/DestinationsPage';
import { CategoryPage } from '@/pages/CategoryPage';
import { DestinationDetailPage } from '@/pages/DestinationDetailPage';
import { ProductsPage } from '@/pages/ProductsPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { AnnouncementsPage } from '@/pages/AnnouncementsPage';
import { VideosPage } from '@/pages/VideosPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { MapPage } from '@/pages/MapPage';
import { ItinerariesPage } from '@/pages/ItinerariesPage';
import { PlanVisitPage } from '@/pages/PlanVisitPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import type { FeaturedVideo } from '@/types/tourism';

const CorePage = lazy(() =>
  import('@/pages/CorePage').then((mod) => ({ default: mod.CorePage }))
);

function AppShell() {
  const { pathname } = useLocation();
  const { publishedVideos } = useCms();
  const [activeVideo, setActiveVideo] = useState<FeaturedVideo | null>(null);

  const isCoreRoute = pathname.startsWith('/core');

  const openOfficialFilm = () => {
    const official = publishedVideos.find((v) => v.featured) ?? publishedVideos[0] ?? null;
    setActiveVideo(official);
  };

  if (isCoreRoute) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-navy-950 text-white text-sm font-medium">
            Loading Angat Core Studio...
          </div>
        }
      >
        <Routes>
          <Route path="/core/*" element={<CorePage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-ivory-50 text-ink-900">
      <Navbar onOpenFilm={openOfficialFilm} />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                onOpenFilm={openOfficialFilm}
                onPlayVideo={(vid) => setActiveVideo(vid)}
                filmOpen={activeVideo !== null}
              />
            }
          />
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route
            path="/destinations/:slug"
            element={<DestinationDetailPage onPlayVideo={(vid) => setActiveVideo(vid)} />}
          />
          <Route
            path="/products"
            element={<ProductsPage onPlayVideo={(vid) => setActiveVideo(vid)} />}
          />
          <Route
            path="/products/:slug"
            element={<ProductDetailPage onPlayVideo={(vid) => setActiveVideo(vid)} />}
          />
          <Route
            path="/announcements"
            element={<AnnouncementsPage onPlayVideo={(vid) => setActiveVideo(vid)} />}
          />
          <Route
            path="/videos"
            element={<VideosPage onPlayVideo={(vid) => setActiveVideo(vid)} />}
          />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/categories/:slug" element={<CategoryPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/itineraries" element={<ItinerariesPage />} />
          <Route path="/plan-your-visit" element={<PlanVisitPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />

      <FloatingLeadershipCutout />

      <MobileBottomNav />

      <VideoTheaterModal
        activeVideo={activeVideo}
        videos={publishedVideos}
        onSelectVideo={(vid) => setActiveVideo(vid)}
        onClose={() => setActiveVideo(null)}
      />
    </div>
  );
}

export function App() {
  return (
    <CmsProvider>
      <LanguageProvider>
        <LightboxProvider>
          <BrowserRouter>
            <ScrollToTop />
            <PageViewTracker />
            <AppShell />
          </BrowserRouter>
        </LightboxProvider>
      </LanguageProvider>
    </CmsProvider>
  );
}

export default App;
