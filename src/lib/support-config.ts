// Keep Lumora's public support identity separate from the inbox that receives
// messages. VITE_SUPPORT_EMAIL can change the destination at deploy time
// without changing any public-facing copy or scattering an inbox through UI.
export const SUPPORT_EMAIL_LABEL = 'support@getlumora.in';

const DEFAULT_SUPPORT_EMAIL_DESTINATION = 'akshaykrishna284@gmail.com';
const EMAIL_ADDRESS_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function resolveSupportEmailDestination(configuredEmail?: string): string {
  const candidate = configuredEmail?.trim();
  return candidate && EMAIL_ADDRESS_PATTERN.test(candidate)
    ? candidate
    : DEFAULT_SUPPORT_EMAIL_DESTINATION;
}

const supportEmailDestination = resolveSupportEmailDestination(import.meta.env?.VITE_SUPPORT_EMAIL);

// Print the branded address only when mail really goes to it (needs an MX record and VITE_SUPPORT_EMAIL).
export const SUPPORT_LINK_TEXT =
  supportEmailDestination === SUPPORT_EMAIL_LABEL ? SUPPORT_EMAIL_LABEL : 'email Lumora Support';

export function buildSupportMailto(
  subject = 'Lumora Support Request',
  body = 'Hi Lumora Support,\n\nIssue / question:\n\nWorkspace / feature involved:\n\nAdditional details:\n',
): string {
  // RFC 6068: a line break in a mailto body is %0D%0A; some mail apps drop a bare %0A.
  const lines = body.replace(/\r?\n/g, '\r\n');
  return `mailto:${supportEmailDestination}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
}

export const SUPPORT_MAILTO = buildSupportMailto();
