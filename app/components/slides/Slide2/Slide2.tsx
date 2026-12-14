"use client";

import { useEffect, useRef } from "react";
import Climber from "../../Climber/Climber";
import { useFitTitle } from "../../../lib/slideUtils";
import "./slide2.css";

const LEDE =
  "I'm an Informatics student who started out building Laravel backends. Now I build AI agents, bots, and automation pipelines that do real work on their own.";

// Kartu: nama + 1 kalimat tentang apa yang SUDAH dibangun dengan teknologi itu
// (bukan definisi teknologinya). Teks tampil -> bahasa Inggris.
type StackItem = [name: string, built: string];

const LANGUAGES: StackItem[] = [
  ["Laravel", "Built AlTrack, a gym workout tracker, and POS and e-commerce apps during my ERP internship."],
  ["PHP", "Wrote the backend of an e-commerce site, including payment integration and inventory."],
  ["MySQL", "Designed the databases behind AlTrack and the POS and e-commerce systems I worked on."],
  ["Python", "Wrote automation scripts and AI chatbot integrations that plug into ERP systems."],
  ["Tailwind CSS", "Styled the interfaces of my Laravel web apps."],
  ["JavaScript", "Added the interactive parts of my Laravel web apps."],
  ["TypeScript", "Built this portfolio in Next.js, from the WebGL hero to the Supabase-backed likes."],
];

const AI_STACK: StackItem[] = [
  ["Claude Code", "My daily agentic coding partner for building features and reviewing code."],
  ["Hermes Agent", "Runs Piter, my personal AI agent with a web dashboard, Telegram bots, and voice."],
  ["n8n", "Built workflow automations and AI chatbots, some wired into ERP systems."],
  ["DeepSeek API", "Writes the scripts for my automated short-video pipeline."],
  ["Remotion", "Renders those videos from code before they auto-post to TikTok, IG, and YouTube."],
  ["Supabase", "Stores this site's projects, certificates, anonymous views, and likes."],
  ["Vercel", "Hosts this portfolio and deploys it automatically from GitHub."],
];

// Stat "Projects shipped" baru tampil kalau proyeknya sudah cukup banyak
const MIN_PROJECTS_FOR_STAT = 4;

function StackSection({ id, title, items }: { id: string; title: string; items: StackItem[] }) {
  return (
    <section className="s2-group" aria-labelledby={id}>
      <h3 id={id} className="s2-label">{title}</h3>
      <ul className="s2-cards">
        {items.map(([name, built]) => (
          <li key={name} className="s2-card">
            <strong>{name}</strong>
            <span>{built}</span>
          </li>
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