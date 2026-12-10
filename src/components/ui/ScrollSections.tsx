'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  ARTIFACTS,
  ARTIFACT_FILTERS,
  filterArtifactsByPath,
  type Artifact,
  type ArtifactPath,
} from '@/config/artifacts';
import { useExperienceStore } from '@/store/useExperienceStore';
import { CameraControlDock } from './CameraControlDock';
import {
  BrushScrollIcon,
  CloseCrossIcon,
  ExternalArrowIcon,
  PactSealIcon,
  RelicVaultIcon,
} from './DaoIcons';

const ArtifactRelicPreview3D = dynamic(
  () => import('@/components/canvas/ArtifactRelicPreview3D').then((mod) => mod.ArtifactRelicPreview3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full aspect-[16/10] rounded-[6px] border border-parchment/15 bg-void flex items-center justify-center font-mono text-xs text-ink-muted">
        Loading 3D relic sculpture...
      </div>
    ),
  }
);

const CHRONICLE_TENETS = [
  {
    num: '01',
    title: 'Perseverance',
    detail: 'Five hundred years of memory taught Fang Yuan to move forward even when every ally turns hostile and every mountain collapses.',
  },
  {
    num: '02',
    title: 'Eternal Life',
    detail: 'Rank, faction, and reputation expire with time. Only eternal life justifies the weight of the demonic path.',
  },
  {
    num: '03',
    title: 'Zero Compromise',
    detail: 'Sentiment clouds judgment. Every battle, alliance, and refinement serves a concrete advantage.',
  },
] as const;

interface RelicCardButtonProps {
  artifact: Artifact;
  index: number;
  featured?: boolean;
  onSelect: (artifact: Artifact, trigger: HTMLButtonElement) => void;
}

function RelicCardButton({ artifact, index, featured = false, onSelect }: RelicCardButtonProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const motionPaused = useExperienceStore((state) => state.motionPaused);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (motionPaused) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    setTilt({
      x: ((y - centerY) / centerY) * -6,
      y: ((x - centerX) / centerX) * 6,
    });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <button
      ref={cardRef}
      type="button"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      onClick={(event) => onSelect(artifact, event.currentTarget)}
      aria-label={`Inspect ${artifact.name}`}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 180ms ease-out, border-color 200ms ease-out, background-color 200ms ease-out',
      }}
      className={`group text-left relative w-full rounded-[12px] border border-parchment/15 bg-obsidian-800 hover:bg-obsidian-700 hover:border-crimson-text active:scale-[0.99] min-w-0 p-6 flex flex-col justify-between ${
        featured
          ? 'border-crimson/50 lg:col-span-3 lg:p-8 lg:grid lg:grid-cols-[1.5fr_1fr] lg:gap-6 lg:items-center'
          : ''
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-3 font-mono text-xs text-crimson-text mb-3">
          <span>{artifact.rank}</span>
          <span className="text-ink-muted tabular-nums">0{index + 1}</span>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3">
          <h3
            className={`font-serif font-bold text-parchment group-hover:text-crimson-text transition-colors ${
              featured ? 'text-2xl lg:text-4xl' : 'text-2xl'
            }`}
          >
            {artifact.name}
          </h3>
          <span className="font-serif text-base text-parchment-muted">{artifact.chinese}</span>
        </div>

        <p className="font-sans text-base text-parchment-muted leading-relaxed max-w-[60ch]">
          {artifact.desc}
        </p>
      </div>

      <div
        className={
          featured
            ? 'flex flex-wrap lg:flex-col justify-between gap-4 pt-5 mt-5 border-t border-parchment/15 lg:mt-0 lg:pt-0 lg:border-t-0 lg:border-l lg:pl-6'
            : 'flex flex-wrap items-center justify-between gap-2 pt-5 mt-5 border-t border-parchment/15'
        }
      >
        <div className="font-mono text-xs text-ink-muted tabular-nums">{artifact.stat}</div>
        <span className="inline-flex items-center min-h-[36px] px-3 rounded-[6px] border border-crimson-text/50 text-crimson-text font-mono text-xs font-semibold tracking-wider uppercase group-hover:bg-crimson group-hover:text-void transition-colors w-fit">
          Inspect 3D Relic
        </span>
      </div>
    </button>
  );
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ScrollSections() {
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null);
  const [activePath, setActivePath] = useState<ArtifactPath>('all');

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderMessage, setSenderMessage] = useState('');
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [formStatus, setFormStatus] = useState<'idle' | 'submitted'>('idle');
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const cameraMode = useExperienceStore((state) => state.cameraMode);
  const setSelectedArtifactId = useExperienceStore((state) => state.setSelectedArtifactId);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedTriggerRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const visibleArtifacts = useMemo(
    () => filterArtifactsByPath(ARTIFACTS, activePath),
    [activePath]
  );

  const handleOpenArtifact = (artifact: Artifact, trigger: HTMLButtonElement) => {
    lastFocusedTriggerRef.current = trigger;
    setSelectedArtifact(artifact);
    setSelectedArtifactId(artifact.id);
  };

  const handleCloseArtifact = React.useCallback(() => {
    setSelectedArtifact(null);
    setSelectedArtifactId(null);
  }, [setSelectedArtifactId]);

  useEffect(() => {
    if (!selectedArtifact) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCloseArtifact();
        return;
      }

      if (event.key !== 'Tab') return;

      const modal = closeButtonRef.current?.closest('[role="dialog"]');
      if (!modal) return;
      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, textarea, [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      lastFocusedTriggerRef.current?.focus();
    };
  }, [selectedArtifact, handleCloseArtifact]);

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (currentIdx + delta + ARTIFACT_FILTERS.length) % ARTIFACT_FILTERS.length;
    setActivePath(ARTIFACT_FILTERS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  const handleTransmissionSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: FormErrors = {};
    const trimmedName = senderName.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMessage = senderMessage.trim();

    if (trimmedName.length < 2) {
      errors.name = 'Enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address (for example, name@example.com).';
    }
    if (trimmedMessage.length < 10) {
      errors.message = 'Write a short message (at least 10 characters).';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setFormStatus('idle');
      setStatusAnnouncement('Fix the highlighted form fields before sending.');
      return;
    }

    setFormErrors({});
    const formattedDraft = `From: ${trimmedName} <${trimmedEmail}>\n\n${trimmedMessage}`;

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(formattedDraft);
        copied = true;
      }
    } catch {
      copied = false;
    }

    setFormStatus('submitted');
    setStatusAnnouncement(
      copied
        ? 'Message formatted and copied to your clipboard. Use Open Mail Client above to launch your email draft.'
        : 'Message validated and ready. Use Open Mail Client above to launch your email draft.'
    );
  };

  const mailtoHref = `mailto:contact@linxx.dev?subject=${encodeURIComponent(
    `Devil's Incarnate Inquiry from ${senderName.trim() || 'Visitor'}`
  )}&body=${encodeURIComponent(
    `Name: ${senderName.trim()}\nEmail: ${senderEmail.trim()}\n\n${senderMessage.trim()}`
  )}`;

  const scrollToManuscript = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById('chapter-manuscript');
    if (target) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="relative z-10 w-full text-parchment pointer-events-none">
      <section
        id="chapter-hero"
        aria-labelledby="hero-heading"
        className="min-h-[100dvh] flex flex-col justify-between pt-20"
      >
        <div className="px-4 md:px-10 pt-2">
          {cameraMode === 'orbit' && (
            <div className="inline-flex items-center px-3 py-1.5 rounded-[6px] border border-crimson-text/50 bg-obsidian-800/95 font-mono text-xs text-crimson-text pointer-events-auto">
              Orbit active: drag the 3D stage or use Left / Right controls
            </div>
          )}
        </div>

        <div className="w-full bg-gradient-to-t from-void via-void/85 to-transparent pt-16 pb-24 md:pb-10 px-4 md:px-10 lg:px-14">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-xl pointer-events-auto">
              <p className="font-mono text-xs tracking-wider text-crimson-text uppercase mb-2">
                Chapter 01 // Fang Yuan Archive
              </p>
              <h1
                id="hero-heading"
                className="font-serif font-bold text-parchment tracking-tight leading-[1.02] text-balance mb-3"
                style={{ fontSize: 'clamp(2.25rem, 5.2vw, 4.5rem)' }}
              >
                DEVIL&apos;S INCARNATE
              </h1>
              <p className="font-sans text-base text-parchment-muted leading-relaxed mb-5 max-w-[46ch]">
                An interactive Three.js study of Gu Zhen Ren&apos;s Reverend Insanity: move across the canvas for 2.5D depth relief or switch into free 3D orbit.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#chapter-manuscript"
                  onClick={scrollToManuscript}
                  className="min-h-[44px] px-5 py-2.5 inline-flex items-center justify-center rounded-[6px] border border-crimson bg-crimson text-void font-mono text-xs font-semibold tracking-wider uppercase hover:bg-crimson-bright active:scale-[0.98] transition-all"
                >
                  Read the Manuscript
                </a>
                <a
                  href="#chapter-archive"
                  onClick={(event) => {
                    event.preventDefault();
                    const el = document.getElementById('chapter-archive');
                    if (el) {
                      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
                    }
                  }}
                  className="min-h-[44px] px-5 py-2.5 inline-flex items-center justify-center rounded-[6px] border border-parchment/25 bg-obsidian-800 text-parchment font-mono text-xs tracking-wider uppercase hover:border-crimson-text hover:text-crimson-text transition-colors"
                >
                  Open Relic Archive
                </a>
              </div>
            </div>

            <div className="hidden md:block shrink-0">
              <CameraControlDock />
            </div>
          </div>
        </div>
      </section>

      <section
        id="chapter-manuscript"
        aria-labelledby="manuscript-heading"
        className="py-14 md:py-20 lg:min-h-[100dvh] flex items-center justify-end px-4 md:px-10 lg:px-14"
      >
        <div className="max-w-2xl w-full rounded-[12px] border border-parchment/15 bg-obsidian-800 p-6 sm:p-8 md:p-10 pointer-events-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-parchment/15 pb-4 mb-5">
            <div className="flex items-center gap-3">
              <BrushScrollIcon className="w-5 h-5 text-crimson-text shrink-0" />
              <span className="font-mono text-xs tracking-wider uppercase text-crimson-text font-semibold">
                Chapter 02 // The Manuscript of Insanity
              </span>
            </div>
            <span className="font-mono text-xs text-ink-muted">CODEX: LINXX_AVO</span>
          </div>

          <h2
            id="manuscript-heading"
            className="font-serif font-bold tracking-tight text-parchment mb-4 leading-tight text-balance"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.6rem)' }}
          >
            &ldquo;One step onto the demonic path, ten thousand years of cold solitude.&rdquo;
          </h2>

          <p className="font-sans text-base text-parchment-muted leading-relaxed mb-6 max-w-[62ch]">
            Fang Yuan walks without hesitation through a world governed by Heaven&apos;s Will and venerable immortals. Every reversal in his five hundred years of memory sharpens his discipline into calculated action, turning calamities and enemies alike into fuel for ascension.
          </p>

          <ol className="divide-y divide-parchment/15 border-t border-parchment/15">
            {CHRONICLE_TENETS.map((tenet) => (
              <li
                key={tenet.num}
                className="py-3.5 grid grid-cols-[2.5rem_1fr] gap-4 items-baseline"
              >
                <span className="font-mono text-sm font-semibold text-crimson-text tabular-nums">
                  {tenet.num}
                </span>
                <div className="min-w-0">
                  <h3 className="font-serif text-xl font-bold text-parchment mb-1">
                    {tenet.title}
                  </h3>
                  <p className="font-sans text-base text-parchment-muted leading-relaxed">
                    {tenet.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="chapter-archive"
        aria-labelledby="archive-heading"
        className="py-16 md:py-28 lg:min-h-[100dvh] flex flex-col justify-center px-4 md:px-10 lg:px-14"
      >
        <div className="max-w-6xl w-full mx-auto pointer-events-auto">
          <div className="rounded-[12px] border border-parchment/15 bg-obsidian-800 p-6 md:p-8 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="flex items-center gap-2.5 text-crimson-text font-mono text-xs tracking-wider uppercase mb-2">
                  <RelicVaultIcon className="w-4 h-4 shrink-0" />
                  <span>Chapter 03 // Rank 9 Inventory</span>
                </div>
                <h2
                  id="archive-heading"
                  className="font-serif font-bold text-parchment tracking-tight leading-tight"
                  style={{ fontSize: 'clamp(1.9rem, 4vw, 3.25rem)' }}
                >
                  The Sovereign Artifacts
                </h2>
              </div>
              <p className="font-sans text-base text-parchment-muted max-w-md leading-relaxed">
                Filter relics by Gu path, then select any dossier to inspect its interactive 3D geometry and canonical lore record.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter artifacts by Gu path"
              className="mt-6 pt-5 border-t border-parchment/15 flex flex-wrap gap-2"
            >
              {ARTIFACT_FILTERS.map((filter, idx) => {
                const selected = activePath === filter.id;
                return (
                  <button
                    key={filter.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${filter.id}`}
                    aria-selected={selected}
                    aria-controls="artifact-tabpanel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActivePath(filter.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, idx)}
                    className={`min-h-[44px] px-4 rounded-[6px] font-mono text-xs tracking-wider transition-colors border ${
                      selected
                        ? 'border-crimson bg-crimson text-void font-semibold'
                        : 'border-parchment/20 bg-void text-parchment-muted hover:border-crimson-text hover:text-parchment'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id="artifact-tabpanel"
            role="tabpanel"
            aria-labelledby={`tab-${activePath}`}
            className="flex flex-col gap-6"
          >
            {visibleArtifacts.length === 0 ? (
              <div className="rounded-[12px] border border-parchment/15 bg-obsidian-800 p-8 text-center">
                <p className="font-sans text-base text-parchment-muted mb-4">
                  No Gu relics match this path filter.
                </p>
                <button
                  type="button"
                  onClick={() => setActivePath('all')}
                  className="min-h-[44px] px-5 rounded-[6px] border border-crimson-text text-crimson-text font-mono text-xs uppercase hover:bg-crimson hover:text-void transition-colors"
                >
                  Show All Relics
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleArtifacts.map((artifact, idx) => (
                  <RelicCardButton
                    key={artifact.id}
                    artifact={artifact}
                    index={idx}
                    featured={Boolean(artifact.featured)}
                    onSelect={handleOpenArtifact}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        id="chapter-pact"
        aria-labelledby="pact-heading"
        className="py-16 md:py-28 px-4 md:px-10 lg:px-14"
      >
        <div className="max-w-2xl w-full mx-auto rounded-[12px] border border-parchment/15 bg-obsidian-800 p-6 sm:p-8 md:p-12 pointer-events-auto">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-full border border-crimson-text/60 flex items-center justify-center mb-5 text-crimson-text">
              <PactSealIcon className="w-8 h-8" />
            </div>

            <span className="font-mono text-xs text-crimson-text font-semibold tracking-wider uppercase mb-2">
              Chapter 04 // Final Pact
            </span>

            <h2
              id="pact-heading"
              className="font-serif font-bold text-parchment tracking-tight mb-3"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.25rem)' }}
            >
              Seal the Pact
            </h2>

            <p className="font-sans text-base text-parchment-muted max-w-lg leading-relaxed">
              Reach out to LINXX_AVO for interactive Three.js builds, shader experiments, or custom web collaborations.
            </p>
          </div>

          <form onSubmit={handleTransmissionSubmit} noValidate className="flex flex-col gap-5 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="pact-name"
                  className="block font-mono text-xs text-parchment mb-2"
                >
                  Your Name
                </label>
                <input
                  id="pact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your Name"
                  value={senderName}
                  onChange={(event) => setSenderName(event.target.value)}
                  aria-invalid={Boolean(formErrors.name)}
                  aria-describedby={formErrors.name ? 'pact-name-error' : undefined}
                  className="w-full min-h-[44px] px-3.5 rounded-[6px] border border-parchment/20 bg-void text-parchment placeholder:text-ink-muted font-sans text-base focus:border-crimson-text"
                />
                {formErrors.name && (
                  <p id="pact-name-error" role="alert" className="mt-1.5 font-mono text-xs text-crimson-text">
                    {formErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pact-email"
                  className="block font-mono text-xs text-parchment mb-2"
                >
                  Email Address
                </label>
                <input
                  id="pact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="email@example.com"
                  value={senderEmail}
                  onChange={(event) => setSenderEmail(event.target.value)}
                  aria-invalid={Boolean(formErrors.email)}
                  aria-describedby={formErrors.email ? 'pact-email-error' : undefined}
                  className="w-full min-h-[44px] px-3.5 rounded-[6px] border border-parchment/20 bg-void text-parchment placeholder:text-ink-muted font-sans text-base focus:border-crimson-text"
                />
                {formErrors.email && (
                  <p id="pact-email-error" role="alert" className="mt-1.5 font-mono text-xs text-crimson-text">
                    {formErrors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="pact-message"
                className="block font-mono text-xs text-parchment mb-2"
              >
                Project Note
              </label>
              <textarea
                id="pact-message"
                name="message"
                rows={4}
                placeholder="Describe your Three.js project, timeline, or collaboration idea..."
                value={senderMessage}
                onChange={(event) => setSenderMessage(event.target.value)}
                aria-invalid={Boolean(formErrors.message)}
                aria-describedby={formErrors.message ? 'pact-message-error' : undefined}
                className="w-full px-3.5 py-3 rounded-[6px] border border-parchment/20 bg-void text-parchment placeholder:text-ink-muted font-sans text-base focus:border-crimson-text resize-y"
              />
              {formErrors.message && (
                <p id="pact-message-error" role="alert" className="mt-1.5 font-mono text-xs text-crimson-text">
                  {formErrors.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="min-h-[48px] px-6 py-3 rounded-[6px] border border-crimson bg-crimson text-void font-mono text-xs font-semibold tracking-wider uppercase hover:bg-crimson-bright active:scale-[0.98] transition-all"
              >
                Prepare Transmission
              </button>

              <a
                href={mailtoHref}
                className="min-h-[48px] px-5 py-3 inline-flex items-center gap-2 rounded-[6px] border border-parchment/25 bg-void text-parchment font-mono text-xs tracking-wider uppercase hover:border-crimson-text hover:text-crimson-text transition-colors"
              >
                <span>Open Mail Client</span>
                <ExternalArrowIcon className="w-3.5 h-3.5" />
              </a>
            </div>

            <div aria-live="polite" className="min-h-[24px]">
              {statusAnnouncement && (
                <p
                  className={`font-mono text-xs ${
                    formStatus === 'submitted' ? 'text-parchment' : 'text-crimson-text'
                  }`}
                >
                  {statusAnnouncement}
                </p>
              )}
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-parchment/15 flex flex-wrap items-center justify-center gap-3 font-mono text-xs">
            <a
              href="https://instagram.com/linxx_avo"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-[6px] text-parchment-muted hover:text-crimson-text transition-colors"
            >
              <span>Instagram: @linxx_avo</span>
              <ExternalArrowIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.tiktok.com/@linxx"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-[6px] text-parchment-muted hover:text-crimson-text transition-colors"
            >
              <span>TikTok: @linxx</span>
              <ExternalArrowIcon className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://github.com/LINXX-LABS"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded-[6px] text-parchment-muted hover:text-crimson-text transition-colors"
            >
              <span>GitHub: LINXX-LABS</span>
              <ExternalArrowIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Glass surface #2 of 2 (R-10): Artifact inspection modal backdrop scrim. */}
      {selectedArtifact && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-void/85 backdrop-blur-md p-4 md:p-6 pointer-events-auto overflow-y-auto"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseArtifact();
            }
          }}
        >
          <div
            className="relative max-w-xl w-full rounded-[12px] border border-crimson-text/50 bg-obsidian-800 p-6 md:p-8 my-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="artifact-dialog-title"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleCloseArtifact}
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[6px] border border-parchment/20 bg-void text-parchment hover:border-crimson-text hover:text-crimson-text transition-colors"
              aria-label="Close artifact details"
            >
              <CloseCrossIcon className="w-4 h-4" />
            </button>

            <div className="font-mono text-xs text-crimson-text font-semibold mb-1.5 pr-12">
              {selectedArtifact.rank}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-5 pr-12">
              <h3 id="artifact-dialog-title" className="font-serif text-3xl font-bold text-parchment">
                {selectedArtifact.name}
              </h3>
              <span className="font-serif text-lg text-parchment-muted">
                {selectedArtifact.chinese}
              </span>
            </div>

            <div className="mb-5">
              <ArtifactRelicPreview3D
                kind={selectedArtifact.relicKind}
                name={selectedArtifact.name}
              />
            </div>

            <p className="font-sans text-base text-parchment-muted leading-relaxed mb-5">
              {selectedArtifact.lore}
            </p>

            <div className="p-4 rounded-[6px] border border-parchment/15 bg-void font-mono text-xs text-parchment-muted mb-6 flex flex-wrap justify-between gap-2 tabular-nums">
              <span className="text-ink-muted">ARCHIVE SPECIFICATION</span>
              <span className="text-crimson-text font-semibold">{selectedArtifact.stat}</span>
            </div>

            <button
              type="button"
              onClick={handleCloseArtifact}
              className="w-full min-h-[48px] py-3 rounded-[6px] border border-crimson-text bg-void text-parchment font-mono text-xs font-semibold tracking-wider uppercase hover:bg-crimson hover:text-void transition-colors"
            >
              Close Relic Dossier
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
