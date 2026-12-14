import React from 'react';

interface TechnoSangamMarkProps {
  className?: string;
}

export default function TechnoSangamMark({ className }: TechnoSangamMarkProps) {
  return (
    <img
      className={['technosangam-logo', className].filter(Boolean).join(' ')}
      src="/technosangam-logo.png"
      alt="TechnoSangam — Innovate · Connect · Collaborate"
      decoding="async"
    />
  );
}
