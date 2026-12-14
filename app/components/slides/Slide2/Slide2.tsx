"use client";

import { useEffect, useRef } from "react";
import Climber from "../../Climber/Climber";
import { useFitTitle } from "../../../lib/slideUtils";
import "./slide2.css";

const LEDE =
  "I'm an Informatics student who started out building Laravel backends. Now I build AI agents, bots, and automation pipelines that do real work on their own.";

// Deretan chip sederhana: nama saja, tanpa deskripsi/kartu (urutan sengaja).
const LANGUAGES = ["Laravel", "PHP", "MySQL", "Python", "Tailwind CSS", "JavaScript", "TypeScript"];
const AI_STACK = ["Claude Code", "Hermes Agent", "n8n", "DeepSeek API", "Remotion", "Supabase", "Vercel"];

// Stat "Projects shipped" baru tampil kalau proyeknya sudah cukup banyak
const MIN_PROJECTS_FOR_STAT = 4;

function StackSection({ id, title, items }: { id: string; title: string; items: string[] }) {
  return (
    <section className="s2-group" aria-labelledby={id}>
      <h3 id={id} className="s2-label">{title}</h3>
      <ul className="s2-chips">
        {items.map((name) => (
          <li key={name} className="s2-chip">{name}</li>
        ))}
      </ul>
    </section>
  );
}

export default function Slide2({ projectCount }: { projectCount: number }) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useFitTitle(titleRef);

  // Slide ini di-pin (sticky) supaya slide 3 bisa menimpanya. Kalau isinya lebih
  // tinggi dari layar (mis. di HP), top dibuat negatif supaya bagian bawahnya
  // tetap bisa dibaca sebelum slide 3 datang.
  useEffect(() => {
    const el = sectionRef.current!;
    const setTop = () => {
      el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
    };
    setTop();
    const ro = new ResizeObserver(setTop);
    ro.observe(el);
    window.addEventListener("resize", setTop);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", setTop);
    };
  }, []);

  return (
    <>
    <section ref={sectionRef} className="s2" aria-labelledby="s2-title">
      <div className="s2-wall" aria-hidden="true" />
      <Climber />

      <div className="s2-inner">
        <div className="s2-main">
          <h2 id="s2-title" ref={titleRef} className="s2-title">
            <span>The Journey</span>
            <span>So Far.</span>
          </h2>

          <p className="s2-lede">{LEDE}</p>

          <StackSection id="s2-langs" title="Languages & Frameworks" items={LANGUAGES} />
          <StackSection id="s2-ai" title="AI Stack" items={AI_STACK} />
        </div>

        {projectCount >= MIN_PROJECTS_FOR_STAT && (
          <div className="s2-bottom">
            <dl className="s2-stats">
              <div>
                <dt>{projectCount}</dt>
                <dd>Projects shipped</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </section>

    {/* Jarak scroll kosong: slide 2 tetap diam & terbaca penuh sebelum slide 3 naik menimpa.
        Atur tingginya lewat .s2-dwell di slide2.css */}
    <div className="s2-dwell" aria-hidden="true" />
    </>
  );
}