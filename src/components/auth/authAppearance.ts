// Midnight Spectrum for the provider's own forms, through Clerk's `appearance` API. Passed to <SignIn> and
// <SignUp> only, never to ClerkProvider, so account screens inside the app keep their look.

const ink = '#13233a';
const text = '#edf5ff';
const muted = '#becde0';
const pale = '#abe4ff';
const ice = '#75cfff';
const boundary = '#678bb6'; // 3:1 or better on navy
const field = '#111f34';

const focusRing = { outline: `2px solid ${ice}`, outlineOffset: '2px' };
const textLink = { color: pale, textDecoration: 'underline', textUnderlineOffset: '4px', minHeight: '44px', display: 'inline-flex', alignItems: 'center' };
const primaryFill = 'linear-gradient(130deg, #61b7fb, #a6e3ff)';
// Clerk draws control edges as box shadows on a more specific selector, hence the !important.
const edge = `0 0 0 1px ${boundary} !important`;
const mono = { filter: 'invert(1)' }; // these marks ship black
// Forced-colours mode removes box shadows, which would leave these controls with no edge at all.
const forced = { '@media (forced-colors: active)': { border: '1px solid ButtonText !important' } };

export const authAppearance = {
  variables: {
    colorPrimary: ice,
    colorPrimaryForeground: ink,
    colorForeground: text,
    colorMutedForeground: muted,
    colorBackground: '#172840',
    colorInput: field,
    colorInputForeground: text,
    colorNeutral: '#ffffff',
    colorDanger: '#ffd9a0',
    colorSuccess: '#80e7c6',
    colorWarning: '#ffd9a0',
    borderRadius: '8px',
    fontFamily: 'var(--mn-font-ui)',
    fontFamilyButtons: 'var(--mn-font-ui)',
    fontSize: '0.9375rem',
  },
  layout: {
    logoPlacement: 'none' as const,
    socialButtonsPlacement: 'top' as const,
    socialButtonsVariant: 'blockButton' as const,
  },
  elements: {
    rootBox: { width: '100%' },
    cardBox: { width: '100%', maxWidth: '100%', margin: 0, overflow: 'visible', border: 0, borderRadius: 0, boxShadow: 'none', background: 'transparent' },
    card: { padding: 0, gap: '20px', border: 0, borderRadius: 0, boxShadow: 'none', background: 'transparent' },
    header: { textAlign: 'left' as const, alignItems: 'flex-start' },
    headerTitle: { fontSize: '1.5rem', lineHeight: 1.25, fontWeight: 700, letterSpacing: '-0.025em' },
    headerSubtitle: { fontSize: '0.9375rem', lineHeight: 1.5 },
    socialButtons: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(7rem, 1fr))',
      gap: '8px',
      // On the narrowest phones three names do not fit a row: two, then the odd one across.
      '@media (max-width: 389px)': { gridTemplateColumns: '1fr 1fr', '& > :last-child:nth-child(odd)': { gridColumn: '1 / -1' } },
    },
    socialButtonsBlockButton: {
      ...forced,
      minHeight: '48px',
      paddingInline: '10px',
      boxShadow: edge,
      background: field,
      color: text,
      '&:hover': { background: '#1e3456' },
      '&:focus-visible': focusRing,
    },
    socialButtonsBlockButtonText: { fontSize: '0.875rem', fontWeight: 700 },
    socialButtonsProviderIcon__github: mono,
    socialButtonsProviderIcon__apple: mono,
    socialButtonsProviderIcon__x: mono,
    dividerLine: { background: 'rgba(122, 163, 208, 0.35)' },
    formFieldLabel: { fontSize: '0.9375rem', fontWeight: 700 },
    formFieldInput: {
      ...forced,
      minHeight: '48px',
      fontSize: '1rem', // 16px keeps iOS from zooming on focus
      background: field,
      color: text,
      boxShadow: edge,
      '&:hover': { boxShadow: `0 0 0 1px ${ice} !important` },
      '&:focus': { boxShadow: `0 0 0 2px ${ice} !important` },
      '&::placeholder': { color: '#93aac8' },
      // "Sign out of all other devices" is also a form input; it must not take the text-field height.
      '&[type="checkbox"]': { minHeight: 0, width: '1.25rem', height: '1.25rem' },
    },
    formFieldAction: textLink,
    formFieldInputShowPasswordButton: { minWidth: '44px', minHeight: '44px', color: muted },
    formButtonPrimary: {
      ...forced,
      minHeight: '48px',
      border: 0,
      background: primaryFill,
      color: ink,
      fontSize: '0.9375rem',
      fontWeight: 700,
      textTransform: 'none' as const,
      boxShadow: '0 4px 24px rgba(70, 155, 255, 0.22)',
      '&::after': { display: 'none' },
      '&:hover': { background: primaryFill, color: ink, boxShadow: '0 6px 30px rgba(70, 155, 255, 0.4)' },
      '&:focus': { boxShadow: '0 4px 24px rgba(70, 155, 255, 0.22)' },
      '&:focus-visible': focusRing,
      '&:active': { transform: 'scale(0.98)' },
    },
    // Six boxes must fit a phone even with the reader's text doubled.
    otpCodeFieldInput: { ...forced, width: 'min(2.75rem, 11vw) !important', height: '3rem', fontSize: '1.125rem', boxShadow: edge, background: field, color: text },
    identityPreview: { maxWidth: '100%', background: field, border: '1px solid #375373' },
    identityPreviewText: { minWidth: 0, overflowWrap: 'anywhere' as const, whiteSpace: 'normal' as const },
    identityPreviewEditButton: { minWidth: '44px', minHeight: '44px', color: pale },
    formResendCodeLink: textLink,
    backLink: textLink,
    // The reset-code step ships a focusable button with no text at all. Hidden only while it is empty.
    formButtonReset: { '&:empty': { display: 'none !important' } },
    alternativeMethodsBlockButton: { ...forced, minHeight: '48px', boxShadow: edge, color: text },
    footer: { marginTop: 0, padding: 0, background: 'transparent', backgroundImage: 'none', '& > *': { background: 'transparent' } },
    footerAction: { justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' as const, padding: '8px 0 4px' },
    footerActionText: { color: muted, fontSize: '0.9375rem' },
    footerActionLink: { ...textLink, fontSize: '0.9375rem', minWidth: '44px', justifyContent: 'center', '&:hover': { color: '#fff' } },
  },
};
