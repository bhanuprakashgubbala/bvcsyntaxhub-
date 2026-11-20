'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';

export default function HodCodespaceRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/hod/customization');
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
      <RefreshCw className="w-8 h-8 text-violet-400 animate-spin" />
      <p className="text-sm text-zinc-400 font-mono">Redirecting to HOD Customization Console...</p>
    </div>
  );
}
