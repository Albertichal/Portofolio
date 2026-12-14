"use client";

// SLIDE 5 — "Certificates" (setelah Selected Work, sebelum kontak).
// Gaya mengikuti Slide 4 (kartu + panel detail lewat portal), tanpa like.
// Data: app/data/certificates.ts. Array kosong -> state "Certificates coming soon".

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFitTitle } from "../../../lib/slideUtils";
import { CERTIFICATES } from "../../../data/certificates";
import "./slide5.css";

export default function Slide5() {
    const titleRef = useRef<HTMLHeadingElement>(null);
    useFitTitle(titleRef);

    const [activeId, setActiveId] = useState<string | null>(null);
    const active = CERTIFICATES.find((c) => c.id === activeId) || null;

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    // sama seperti Slide 4: Escape menutup panel, scroll halaman dikunci selama panel terbuka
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
        <section className="s5" aria-labelledby="s5-title">
            <div className="s5-bg" aria-hidden="true" />

            <div className="s5-inner">
                <div className="s5-head">
                    <h2 id="s5-title" ref={titleRef} className="s5-title">
                        <span>Certificates.</span>
                    </h2>
                    <p className="s5-subtitle">Courses and certifications I&apos;ve completed.</p>
                </div>

                {CERTIFICATES.length === 0 ? (
                    <div className="s5-empty">
                        <svg className="s5-empty-icon" viewBox="0 0 24 24" aria-hidden="true">
                            <rect x="3.5" y="4.5" width="17" height="12" rx="1.5" />
                            <path d="M7 8.5h10M7 11.5h6" />
                            <circle cx="15.5" cy="17.5" r="2.5" />
                            <path d="M14.2 19.6 13.5 22l2-1 2 1-.7-2.4" />
                        </svg>
                        <p className="s5-empty-title">Certificates coming soon</p>
                        <p className="s5-empty-text">New certificates will show up here as I earn them.</p>
                    </div>
                ) : (
                    <div className="s5-track" role="list">
                        {CERTIFICATES.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                role="listitem"
                                className="s5-card"
                                onClick={() => setActiveId(c.id)}
                                aria-haspopup="dialog"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img className="s5-card-img" src={c.image} alt={`${c.title} certificate`} loading="lazy" />
                                <span className="s5-card-title">{c.title}</span>
                                <span className="s5-card-meta">
                                    {c.issuer} · {c.date}
                                </span>
                                <span className="s5-card-cta">View certificate →</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {mounted &&
                createPortal(
                    <div
                        className={`s5-overlay ${active ? "is-open" : ""}`}
                        role="dialog"
                        aria-modal="true"
                        aria-hidden={!active}
                        aria-label={active?.title}
                        onClick={() => setActiveId(null)}
                    >
                        {active && (
                            <div className="s5-panel" onClick={(e) => e.stopPropagation()}>
                                <button
                                    type="button"
                                    className="s5-close"
                                    onClick={() => setActiveId(null)}
                                    aria-label="Close"
                                >
                                    ✕
                                </button>
                                <p className="s5-panel-tag">Certificate</p>
                                <h3 className="s5-panel-title">{active.title}</h3>
                                <p className="s5-panel-meta">
                                    {active.issuer} · {active.date}
                                </p>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img className="s5-panel-img" src={active.image} alt={`${active.title} certificate`} />
                                {active.credentialUrl && (
                                    <a
                                        href={active.credentialUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="s5-panel-link"
                                    >
                                        Verify credential ↗
                                    </a>
                                )}
                            </div>
                        )}
                    </div>,
                    document.body
                )}
        </section>
    );
}
