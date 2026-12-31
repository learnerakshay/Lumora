import React from 'react';
import { GraduationCap, LibraryBig, Mouse } from 'lucide-react';

export function EntryStrip() {
  return (
    <nav className="mn-strip" aria-label="Start exploring">
      <a href="#grounding">
        <GraduationCap size={21} color="#b5b0fa" aria-hidden="true" />
        Learn
      </a>
      <a href="#about">
        <Mouse size={21} color="#91caff" aria-hidden="true" />
        Scroll
      </a>
      <a href="#features">
        <LibraryBig size={21} color="#9be0c9" aria-hidden="true" />
        Library
      </a>
    </nav>
  );
}
