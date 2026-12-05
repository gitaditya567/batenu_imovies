'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/ui/misc';

/** Client-side guard. roles: e.g. ['owner','broker','admin']. The API enforces the same rules. */
export default function RequireAuth({ roles, children, fallback }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, router, pathname]);

  if (loading || !user) return <PageLoader />;
  if (roles && !roles.includes(user.role)) return fallback || null;
  return children;
}
