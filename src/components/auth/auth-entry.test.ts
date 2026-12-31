// Contracts for the entry pages. Following CLAUDE.md, pure logic is called directly and component wiring is
// checked on the source.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { returnPathFor, safeReturnPath, withReturn } from './returnPath';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('only a path inside the app is accepted as a return destination', () => {
  for (const good of ['/pricing', '/skills', '/workspaces/abc?tab=sources#top', '/terms#refunds']) {
    assert.equal(safeReturnPath(good), good);
  }
  // Each of these leaves the site, or becomes protocol-relative, under the browser's own URL rules.
  for (const hostile of ['//evil.example', '/\\evil.example', '/\\/evil.example', 'https://evil.example', 'javascript:alert(1)', '/..//evil.example', '/\t/evil.example', 'pricing', '', null, undefined]) {
    assert.equal(safeReturnPath(hostile), null, `accepted ${JSON.stringify(hostile)}`);
  }
});

test('returning to an entry page is refused, so sign-in cannot loop', () => {
  for (const loop of ['/sign-in', '/sign-up', '/sign-in/factor-one', '/sign-up?redirect=/sign-in']) assert.equal(safeReturnPath(loop), null);
  assert.equal(safeReturnPath('/sign-in-help'), '/sign-in-help');
});

test('?redirect= wins, then the page a route guard turned the visitor away from', () => {
  const from = { pathname: '/workspaces/abc', search: '?tab=chat', hash: '' };
  assert.equal(returnPathFor({ search: '', state: { from } }), '/workspaces/abc?tab=chat');
  assert.equal(returnPathFor({ search: '?redirect=/pricing', state: { from } }), '/pricing');
  assert.equal(returnPathFor({ search: '?redirect=//evil.example', state: { from } }), '/workspaces/abc?tab=chat');
  assert.equal(returnPathFor({ search: '', state: null }), null);
  assert.equal(withReturn('/sign-up', '/pricing'), '/sign-up?redirect=%2Fpricing');
  assert.equal(withReturn('/sign-up', null), '/sign-up');
});

test('the entry pages show the provider’s own forms, so only methods it has configured appear', () => {
  const signIn = read('../../pages/SignInPage.tsx');
  const signUp = read('../../pages/SignUpPage.tsx');
  assert.match(signIn, /<SignIn\s+routing="path"\s+path="\/sign-in"/);
  assert.match(signUp, /<SignUp\s+routing="path"\s+path="\/sign-up"/);
  // No hand-written provider buttons, no second credential form, no hand-off to the hosted page.
  for (const source of [signIn, signUp, read('./AuthShell.tsx'), read('../AuthProvider.tsx')]) {
    assert.doesNotMatch(source, /GitHub|Google|LinkedIn|type="password"|redirectToSign(In|Up)/);
  }
});

test('the destination is validated before it reaches the provider', () => {
  for (const page of ['../../pages/SignInPage.tsx', '../../pages/SignUpPage.tsx']) {
    const source = read(page);
    assert.match(source, /useState\(\(\) => returnPathFor\(location\)\)/);
    assert.match(source, /forceRedirectUrl=\{returnPath\}/);
    assert.match(source, /fallbackRedirectUrl="\/workspaces"/);
    assert.doesNotMatch(source, /searchParams\.get\(/);
  }
  assert.match(read('../PublicOnlyRoute.tsx'), /returnPathFor\(location\)[\s\S]*returnPath \?\? '\/workspaces'/);
});

test('provider styling stays on the entry forms, never on account screens inside the app', () => {
  assert.doesNotMatch(read('../AuthProvider.tsx'), /appearance=/);
  assert.match(read('../../pages/SignInPage.tsx'), /appearance=\{authAppearance\}/);
  assert.match(read('../../pages/SignUpPage.tsx'), /appearance=\{authAppearance\}/);
});

test('the arrival motion runs once, stops for reduced motion, and never touches the form', () => {
  const css = read('./auth.css');
  assert.doesNotMatch(css, /infinite/);
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{\s*\.au-line, \.au-net__arc, \.au-net__halo \{ animation: none; \}/);
  for (const rule of css.match(/^[^@\n{}]*\.au-(panel|task)[^{]*\{[^}]*\}/gm) ?? []) assert.doesNotMatch(rule, /animation/);
});

test('the entry pages pull in no landing-page weight', () => {
  for (const file of ['./AuthShell.tsx', './AuthNetwork.tsx', '../../pages/SignInPage.tsx', '../../pages/SignUpPage.tsx']) {
    assert.doesNotMatch(read(file), /from '.*(three|gsap|lenis|landing\/(?!LumoraBrand|midnight\/midnight-base))/);
  }
});
