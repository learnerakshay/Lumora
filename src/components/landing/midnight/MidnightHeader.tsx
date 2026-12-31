import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, Search, X } from 'lucide-react';
import { useAuth } from '../../AuthProvider';
import { LumoraBrand } from '../LumoraBrand';
import { SpotlightLauncher } from '../SpotlightLauncher';

const SECTION_LINKS = [
  { href: '#about', label: 'How it works' },
  { href: '#grounding', label: 'Evidence' },
  { href: '#career-intelligence', label: 'Career' },
  { href: '#pricing', label: 'Pricing' },
];
// Everywhere else the landing sections are a route away, and the public pages need their own way round.
const PAGE_LINKS = [
  { href: '/#about', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/faq', label: 'FAQ' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function MidnightHeader({ sectionsReady = false }: { sectionsReady?: boolean }) {
  const { isSignedIn, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [current, setCurrent] = useState('');
  const { pathname } = useLocation();
  const home = pathname === '/';

  const sectionLink = (link: { href: string; label: string }, onClick?: () => void) =>
    home ? (
      <a key={link.href} href={link.href} onClick={onClick} aria-current={current === link.href ? 'location' : undefined}>
        {link.label}
      </a>
    ) : (
      <Link key={link.href} to={link.href} onClick={onClick} aria-current={pathname === link.href ? 'page' : undefined}>
        {link.label}
      </Link>
    );
  const links = home ? SECTION_LINKS : PAGE_LINKS;

  // Underlines the nav link of the section crossing the middle of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) setCurrent(href);
          else setCurrent((value) => (value === href ? '' : value));
        }
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    for (const { href } of SECTION_LINKS) {
      const section = document.getElementById(href.slice(1));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [sectionsReady]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  // Focus moves to the toggle first so the launcher has a visible element to restore focus to.
  const openLauncherFromMenu = () => {
    toggleRef.current?.focus();
    setMenuOpen(false);
    setLauncherOpen(true);
  };
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header
        ref={headerRef}
        className="mn-header"
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
        }}
      >
        <span className="mn-progress" aria-hidden="true" />
        <div className="mn-header__bar">
          <Link to="/" className="mn-brand" aria-label="Lumora home">
            <LumoraBrand compact />
          </Link>

          <nav className="mn-nav" aria-label={home ? 'Sections' : 'Main'}>
            {links.map((link) => sectionLink(link))}
          </nav>

          <div className="mn-header__actions">
            <button type="button" className="mn-icon-btn mn-desktop" aria-label="Quick launcher (Ctrl+K)" title="Quick launcher (Ctrl+K)" onClick={() => setLauncherOpen(true)}>
              <Search size={18} aria-hidden="true" />
            </button>
            {isSignedIn ? (
              <>
                <Link to="/workspaces" className="mn-header__link mn-desktop">Workspaces</Link>
                <button type="button" className="mn-icon-btn mn-desktop" aria-label="Sign out" title="Sign out" onClick={() => void signOut()}>
                  <LogOut size={18} aria-hidden="true" />
                </button>
              </>
            ) : (
              <Link to="/sign-in" className="mn-header__link mn-desktop">Sign in</Link>
            )}
            {home ? (
              <a href="#grounding" className="mn-btn mn-btn--primary" onClick={closeMenu}>Explore the demo</a>
            ) : (
              <Link to="/#grounding" className="mn-btn mn-btn--primary" onClick={closeMenu}>Explore the demo</Link>
            )}
            <button
              ref={toggleRef}
              type="button"
              className="mn-icon-btn mn-toggle"
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls="mn-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <nav id="mn-menu" className="mn-menu" aria-label="Mobile" hidden={!menuOpen}>
          {links.map((link) => sectionLink(link, closeMenu))}
          {isSignedIn ? (
            <>
              <Link to="/workspaces" onClick={closeMenu}>Workspaces</Link>
              <button type="button" onClick={() => void signOut()}>Sign out</button>
            </>
          ) : (
            <Link to="/sign-in" onClick={closeMenu}>Sign in</Link>
          )}
          <button type="button" onClick={openLauncherFromMenu}>
            <Search size={18} aria-hidden="true" />
            Quick launcher
          </button>
        </nav>
      </header>

      {/* Outside the header: its backdrop-filter would trap this fixed overlay. */}
      <SpotlightLauncher open={launcherOpen} onOpenChange={setLauncherOpen} />
    </>
  );
}
