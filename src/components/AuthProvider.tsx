import React, { createContext, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClerkProvider,
  useAuth as useClerkAuth,
  useUser as useClerkUser,
  useClerk,
} from '@clerk/clerk-react';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  imageUrl?: string;
  provider?: string;
  authProvider: 'google' | 'github' | 'email' | 'other';
}

interface AuthContextType {
  isLoaded: boolean;
  isSignedIn: boolean;
  authenticatedUserId: string | null;
  user: AuthUser | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const clerkPublishableKey = (import.meta as any).env.VITE_CLERK_PUBLISHABLE_KEY;

if (!clerkPublishableKey) {
  throw new Error('VITE_CLERK_PUBLISHABLE_KEY is required');
}

function resolveAuthProvider(clerkUser: ReturnType<typeof useClerkUser>['user']): AuthUser['authProvider'] {
  const externalProvider = clerkUser?.externalAccounts?.[0]?.provider;
  if (!externalProvider) return 'email';
  if (externalProvider.includes('google')) return 'google';
  if (externalProvider.includes('github')) return 'github';
  return 'other';
}

function resolveDisplayName(
  fullName?: string | null,
  firstName?: string | null,
  email?: string | null,
): string {
  if (fullName?.trim()) return fullName.trim();
  if (firstName?.trim()) return firstName.trim();
  if (email?.includes('@')) return email.split('@')[0].trim() || 'User';
  return 'User';
}

function ClerkAuthContextProvider({ children }: { children: React.ReactNode }) {
  const clerk = useClerk();
  const { isLoaded, isSignedIn, userId } = useClerkAuth();
  const { user: clerkUser } = useClerkUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress || '';
  const user: AuthUser | null = clerkUser
    ? {
        id: clerkUser.id,
        email,
        fullName: resolveDisplayName(clerkUser.fullName, clerkUser.firstName, email),
        imageUrl: clerkUser.imageUrl,
        provider: 'clerk',
        authProvider: resolveAuthProvider(clerkUser),
      }
    : null;

  const signOut = async () => {
    await clerk.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        isLoaded,
        isSignedIn: Boolean(isSignedIn),
        authenticatedUserId: userId || null,
        user,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Wording only, for the provider's sign-in and sign-up forms. With three or more providers the buttons carry
// the provider's name alone, so all three stay readable side by side.
const localization = {
  socialButtonsBlockButtonManyInView: '{{provider|titleize}}',
  signIn: { start: { subtitle: 'Welcome back. Choose how to continue.' } },
  signUp: { start: { subtitle: 'Choose how to create your account.' } },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Lets the provider move between its own steps without reloading the app.
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  return (
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      routerPush={(to) => navigateRef.current(to)}
      routerReplace={(to) => navigateRef.current(to, { replace: true })}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/workspaces"
      signUpFallbackRedirectUrl="/workspaces"
      localization={localization}
    >
      <ClerkAuthContextProvider>{children}</ClerkAuthContextProvider>
    </ClerkProvider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
