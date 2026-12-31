import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { returnPathFor } from './auth/returnPath';

/**
 * Keeps signed-in visitors off the entry pages. While the session is still being checked the page renders, and
 * the entry page holds its form back itself, so nothing flashes a whole-screen loader.
 */
export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useAuth();
  const location = useLocation();
  // Read once: the provider's own step paths (/sign-in/factor-one) drop the query and state.
  const [returnPath] = useState(() => returnPathFor(location));

  if (isLoaded && isSignedIn) {
    return <Navigate to={returnPath ?? '/workspaces'} replace />;
  }

  return <>{children}</>;
}
