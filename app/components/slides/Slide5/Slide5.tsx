"use client";

// SLIDE 5 — "Certificates" (setelah Selected Work, sebelum kontak).
// Kartu langsung menampilkan gambar sertifikat + judul + penerbit.
// Klik kartu -> panel (portal) dengan gambar besar, tanggal, link credential, dan like.
// Data datang dari props (tabel Supabase `certificates`, fallback app/data/certificates.ts).
// Array kosong -> state "Certificates coming soon".

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFitTitle, useMounted } from "../../../lib/slideUtils";
import { useLikes } from "../../../lib/stats";
import type { Certificate } from "../../../data/certificates";
import HeartWeb, { LikeButton } from "../../HeartWeb/HeartWeb";
import "./slide5.css";

// "2026-03-01" -> "Mar 2026" (selalu bahasa Inggris, zona UTC supaya server = client)
function formatDate(iso?: string) {
    if (!iso) return null;
    const d = new Date(`${iso}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export default function Slide5({ certificates }: { certificates: Certificate[] }) {
    const titleRef = useRef<HTMLHeadingElement>(null);
    useFitTitle(titleRef);
    const { ready, counts, mine, toggle } = useLikes("certificate");

    const [activeId, setActiveId] = useState<string | null>(null);
    const active = certificates.find((c) => c.id === activeId) || null;
    const activeLiked = active ? mine.includes(active.id) : false;
    const activeDate = formatDate(active?.issuedOn);

    const mounted = useMounted();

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

                {certificates.length === 0 ? (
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
                    <ul className="s5-track">
                        {certificates.map((c) => (
                            <li key={c.id} className="s5-item">
                                <button
                                    type="button"
                                    className="s5-card"
                                    onClick={() => setActiveId(c.id)}
                                    aria-haspopup="dialog"
                                    aria-label={`${c.title} by ${c.issuer}, open details`}
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        className="s5-card-img"
                                        src={c.image}
                                        alt={`${c.title} certificate`}
                                        width={640}
                                        height={452}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                    <span className="s5-card-title">{c.title}</span>
                                    <span className="s5-card-meta">{c.issuer}</span>
                                    {ready && (
                                        <span className={`s5-card-likes ${mine.includes(c.id) ? "is-liked" : ""}`}>
                                            <HeartWeb />
                                            <span>{counts[c.id] ?? 0}</span>
                                        </span>
                                    )}
                                </button>
                            </li>
                        ))}
                    </ul>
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
                                    {active.issuer}
                                    {activeDate && <> · {activeDate}</>}
                                </p>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    className="s5-panel-img"
                                    src={active.image}
                                    alt={`${active.title} certificate`}
                                    decoding="async"
                                />
                                <div className="s5-panel-actions">
                                    {ready && (
                                        <LikeButton
                                            liked={activeLiked}
                                            count={counts[active.id] ?? 0}
                                            onToggle={() => toggle(active.id)}
                                            label="certificate"
                                        />
                                    )}
                                    {active.credentialUrl && (
                                        <a
                                            href={active.credentialUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="s5-panel-link"
                                        >
                                            View credential ↗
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
