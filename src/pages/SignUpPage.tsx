import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SignUp } from '@clerk/clerk-react';
import { authAppearance } from '../components/auth/authAppearance';
import { AuthWaiting } from '../components/auth/AuthShell';
import { returnPathFor, withReturn } from '../components/auth/returnPath';
import { usePageMeta } from '../components/public/usePageMeta';

export function SignUpPage() {
  const location = useLocation();
  const [returnPath] = useState(() => returnPathFor(location));
  usePageMeta('Create your account — Lumora', 'Create a Lumora account.', null);

  return (
    <SignUp
      routing="path"
      path="/sign-up"
      signInUrl={withReturn('/sign-in', returnPath)}
      forceRedirectUrl={returnPath}
      fallbackRedirectUrl="/workspaces"
      signInForceRedirectUrl={returnPath}
      signInFallbackRedirectUrl="/workspaces"
      appearance={authAppearance}
      fallback={<AuthWaiting mode="sign-up" />}
    />
  );
}
