import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SignIn } from '@clerk/clerk-react';
import { authAppearance } from '../components/auth/authAppearance';
import { AuthWaiting } from '../components/auth/AuthShell';
import { returnPathFor, withReturn } from '../components/auth/returnPath';
import { usePageMeta } from '../components/public/usePageMeta';

export function SignInPage() {
  const location = useLocation();
  // Read once: the provider's step paths drop the query and state that carry the destination.
  const [returnPath] = useState(() => returnPathFor(location));
  usePageMeta('Sign in — Lumora', 'Sign in to your Lumora Workspaces.', null);

  // The provider's own form: its methods, rules, errors and verification steps are all unchanged.
  return (
    <SignIn
      routing="path"
      path="/sign-in"
      signUpUrl={withReturn('/sign-up', returnPath)}
      forceRedirectUrl={returnPath}
      fallbackRedirectUrl="/workspaces"
      signUpForceRedirectUrl={returnPath}
      signUpFallbackRedirectUrl="/workspaces"
      appearance={authAppearance}
      fallback={<AuthWaiting mode="sign-in" />}
    />
  );
}
