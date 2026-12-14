"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFitTitle, useMounted } from "../../../lib/slideUtils";
import { useLikes } from "../../../lib/stats";
import type { Project } from "../../../data/projects";
import HeartWeb, { LikeButton } from "../../HeartWeb/HeartWeb";
import "./slide4.css";

// Data proyek datang dari props (diambil di server dari tabel Supabase `projects`,
// fallback app/data/projects.ts). Cara menambah proyek: docs/CONTENT.md.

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

export default function Slide4({ projects }: { projects: Project[] }) {
    const titleRef = useRef<HTMLHeadingElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    useFitTitle(titleRef);
    const { ready, counts, mine, toggle } = useLikes("project");

    const [activeId, setActiveId] = useState<string | null>(null);
    const active = projects.find((p) => p.id === activeId) || null;
    const activeLiked = active ? mine.includes(active.id) : false;

    const mounted = useMounted();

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
                        {projects.map((prop) => (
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
                                        <LikeButton
                                            liked={activeLiked}
                                            count={counts[active.id] ?? 0}
                                            onToggle={() => toggle(active.id)}
                                            label="project"
                                        />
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
