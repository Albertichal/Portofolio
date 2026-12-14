"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFitTitle } from "../../../lib/slideUtils";
import { useLikes } from "../../../lib/stats";
import { PROJECTS, type Project } from "../../../data/projects";
import "./slide4.css";

// Data proyek ada di app/data/projects.ts (dipakai juga Slide 2).
// Cara menambah proyek + pengingat whitelist Supabase: lihat komentar di file itu.

// Jaring laba-laba (dipakai sebagai lingkaran di sekeliling hati)
function WebIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 44 44" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round">
                <line x1="22" y1="22" x2="22" y2="2" />
                <line x1="22" y1="22" x2="36.5" y2="7.5" />
                <line x1="22" y1="22" x2="42" y2="22" />
                <line x1="22" y1="22" x2="36.5" y2="36.5" />
                <line x1="22" y1="22" x2="22" y2="42" />
                <line x1="22" y1="22" x2="7.5" y2="36.5" />
                <line x1="22" y1="22" x2="2" y2="22" />
                <line x1="22" y1="22" x2="7.5" y2="7.5" />
                <path d="M22 8.5 L32.5 11.5 L35.5 22 L32.5 32.5 L22 35.5 L11.5 32.5 L8.5 22 L11.5 11.5 Z" />
                <path d="M22 15 L27.5 16.8 L29 22 L27.5 27.2 L22 29 L16.5 27.2 L15 22 L16.5 16.8 Z" />
            </g>
        </svg>
    );
}

// Hati dengan jaring mengelilinginya
function HeartWeb() {
    return (
        <span className="s4-heart" aria-hidden="true">
            <WebIcon className="s4-heart-web" />
            <svg className="s4-heart-icon" viewBox="0 0 24 24">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
        </span>
    );
}

// Panel studi kasus: dipakai proyek yang punya caseStudy (wajib untuk proyek tanpa domain)
function CaseStudyBlock({ project }: { project: Project }) {
    const cs = project.caseStudy;
    if (!cs) return null;
    const rows: [string, string][] = [
        ["Problem", cs.problem],
        ["Solution", cs.solution],
        ["Result", cs.result],
    ];
    return (
        <dl className="s4-case">
            {rows.map(([label, text]) => (
                <div key={label} className="s4-case-row">
                    <dt>{label}</dt>
                    <dd>{text}</dd>
                </div>
            ))}
        </dl>
    );
}

export default function Slide4() {
    const titleRef = useRef<HTMLHeadingElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    useFitTitle(titleRef);
    const { ready, counts, mine, toggle } = useLikes();

    const [activeId, setActiveId] = useState<string | null>(null);
    const active = PROJECTS.find((p) => p.id === activeId) || null;
    const activeLiked = active ? mine.includes(active.id) : false;

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (!active) return;

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setActiveId(null);
        };
        window.addEventListener("keydown", onKey);

        const html = document.documentElement;
        const prevHtml = html.style.overflow;
        const prevBody = document.body.style.overflow;
        html.style.overflow = "hidden";
        document.body.style.overflow = "hidden";

        return () => {
            window.removeEventListener("keydown", onKey);
            html.style.overflow = prevHtml;
            document.body.style.overflow = prevBody;
        };
    }, [active]);

    return (
        <section className="s4" aria-labelledby="s4-title">
            <div className="s4-bg" aria-hidden="true" />

            <div className="s4-inner">
                <div className="s4-head">
                    <div className="s4-title-wrap">
                        <h2 id="s4-title" ref={titleRef} className="s4-title">
                            <span>Selected</span>
                            <span>Work.</span>
                        </h2>
                        <p className="s4-subtitle">
                            A few things I&apos;ve built and shipped.
                        </p>
                    </div>
                </div>

                <div className="s4-track-wrap">
                    <div ref={trackRef} className="s4-track" role="list">
                        {PROJECTS.map((prop) => (
                            <button
                                key={prop.id}
                                type="button"
                                role="listitem"
                                className="s4-card"
                                onClick={() => setActiveId(prop.id)}
                                aria-haspopup="dialog"
                            >
                                <span className="s4-card-name">{prop.name}</span>
                                <span className="s4-card-stack">
                                    {prop.stack.map((s) => (
                                        <span key={s} className="s4-chip">
                                            {s}
                                        </span>
                                    ))}
                                </span>
                                {ready && (
                                    <span className={`s4-card-likes ${mine.includes(prop.id) ? "is-liked" : ""}`}>
                                        <HeartWeb />
                                        <span>{counts[prop.id] ?? 0}</span>
                                    </span>
                                )}
                                <span className="s4-card-cta">
                                    {prop.domain ? "View project →" : "View case study →"}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {mounted &&
                createPortal(
                    <div
                        className={`s4-overlay ${active ? "is-open" : ""}`}
                        role="dialog"
                        aria-modal="true"
                        aria-hidden={!active}
                        aria-label={active?.name}
                        onClick={() => setActiveId(null)}
                    >
                        {active && (
                            <div className="s4-panel" onClick={(e) => e.stopPropagation()}>
                                <button
                                    type="button"
                                    className="s4-close"
                                    onClick={() => setActiveId(null)}
                                    aria-label="Close"
                                >
                                    ✕
                                </button>

                                <p className="s4-panel-tag">
                                    {active.domain ? "Project Overview" : "Case Study"}
                                </p>
                                <h3 className="s4-panel-title">{active.name}</h3>
                                <div className="s4-panel-stack">
                                    {active.stack.map((s) => (
                                        <span key={s} className="s4-chip">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                                <p className="s4-panel-readme">{active.readme}</p>

                                {active.images && active.images.length > 0 && (
                                    <div className="s4-panel-gallery">
                                        {active.images.map((src, i) => (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                key={src}
                                                src={src}
                                                alt={`${active.name} screenshot ${i + 1}`}
                                                loading="lazy"
                                            />
                                        ))}
                                    </div>
                                )}

                                {active.caseStudy && <CaseStudyBlock project={active} />}

                                <div className="s4-panel-actions">
                                    {ready && (
                                        <button
                                            type="button"
                                            className={`s4-like ${activeLiked ? "is-liked" : ""}`}
                                            onClick={() => toggle(active.id)}
                                            aria-pressed={activeLiked}
                                            aria-label={activeLiked ? "Unlike this project" : "Like this project"}
                                        >
                                            <HeartWeb />
                                            <span>{counts[active.id] ?? 0}</span>
                                        </button>
                                    )}
                                    {active.domain && (
                                        <a
                                            href={active.domain}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="s4-panel-link"
                                        >
                                            {active.domain.replace(/^https?:\/\//, "").replace(/\/$/, "")} ↗
                                        </a>
                                    )}
                                    {active.repo && (
                                        <a
                                            href={active.repo}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="s4-panel-link"
                                        >
                                            Source code ↗
                                        </a>
                                    )}
                                    {active.demoVideo && (
                                        <a
                                            href={active.demoVideo}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="s4-panel-link"
                                        >
                                            Watch demo ↗
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>,
                    document.body
                )}
        </section>
    );
}
