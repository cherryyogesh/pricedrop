'use client';

import { useEffect } from 'react';

export function BootstrapClient() {
  useEffect(() => {
    // Safely load Bootstrap 5 bundle (with Popper) on client side
    // @ts-ignore
    import('bootstrap/dist/js/bootstrap.bundle.min.js').catch(() => {
      // Ignore in non-browser environments
    });
  }, []);

  return null;
}
