"use client";

import { useEffect, useRef } from "react";
import Climber from "../../Climber/Climber";
import { useFitTitle } from "../../../lib/slideUtils";
import { PROJECTS } from "../../../data/projects";
import "./slide2.css";

const LEDE =
  "I'm an Informatics student who started out building Laravel backends. Now I build AI agents, bots, and automation pipelines that do real work on their own.";

// Angka = perkiraan jujur tingkat penguasaan (skala 0-100), bukan sertifikasi.
// Aturan: tidak ada yang di atas 90; JavaScript/TypeScript di bawah Laravel/PHP.
const SKILLS: [string, number][] = [
  ["Laravel", 85],
  ["PHP", 82],
  ["MySQL", 80],
  ["Python", 72],
  ["Claude Code", 80],
  ["n8n Automation", 75],
  ["Tailwind CSS", 76],
  ["JavaScript", 68],
  ["TypeScript", 60],
  ["ERP Implementation", 70],
];

const TOOLS: [string, string][] = [
  ["Claude Code", "Agentic coding & code review"],
  ["Hermes Agent", "Personal AI agent & Telegram bots"],
  ["DeepSeek API", "LLM for automation"],
  ["Remotion", "Programmatic video"],
  ["Supabase", "Database & backend"],
  ["Vercel", "Deployment"],
];

// Jumlah proyek dihitung otomatis dari data Slide 4 (app/data/projects.ts)
const STATS: [string, string][] = [
  [String(PROJECTS.length), PROJECTS.length === 1 ? "Project shipped" : "Projects shipped"],
];

export default function Slide2() {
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

          <h3 className="s2-label">Technical skills</h3>
          <ul className="s2-skills">
            {SKILLS.map(([name, level]) => (
              <li key={name}>
                {name} <b>{level}</b>
              </li>
            ))}
          </ul>
        </div>

        <div className="s2-bottom">
          <div className="s2-stack">
            <h3 className="s2-label">AI stack</h3>
            <ul className="s2-tools">
              {TOOLS.map(([name, role]) => (
                <li key={name}>
                  <strong>{name}</strong>
                  <span>{role}</span>
                </li>
              ))}
            </ul>
          </div>

          <dl className="s2-stats">
            {STATS.map(([value, label]) => (
              <div key={label}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>

    {/* Jarak scroll kosong: slide 2 tetap diam & terbaca penuh sebelum slide 3 naik menimpa.
        Atur tingginya lewat .s2-dwell di slide2.css */}
    <div className="s2-dwell" aria-hidden="true" />
    </>
  );
}