import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { LakbayCrest } from '@/components/LakbayCrest';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] pt-28 pb-20 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 text-center border border-[#E7E2D8] shadow-lg space-y-4">
        <div className="flex justify-center">
          <LakbayCrest className="w-16 h-16" />
        </div>
        <h1 className="font-editorial text-3xl font-semibold text-[#0B2259]">Page Not Found</h1>
        <p className="text-sm text-[#5A667D]">
          The destination or page you scanned may have moved. Explore all official Angat Tourism landmarks below.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0B2259] text-white text-xs font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/destinations"
            className="inline-flex items-center justify-center px-5 py-3 rounded-full bg-[#D9A441] text-[#061333] text-xs font-bold"
          >
            All Destinations
          </Link>
        </div>
      </div>
    </div>
  );
}
