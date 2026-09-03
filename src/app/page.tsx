import Image from "next/image";
import Link from "next/link";
import { Lock, ArrowUpRight } from "lucide-react";
import { MultiStepInquiryForm } from "@/components/form/MultiStepInquiryForm";

export default function Home() {
  return (
    <main className="form-light relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#F6F5F1] text-[#14141a] selection:bg-gold-500/30">
      {/* ── Cinematic floating background ── */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {/* 3D gold torus — top right */}
        <div className="absolute -right-24 -top-24 h-[460px] w-[460px] opacity-30 animate-float-slow">
          <svg viewBox="0 0 400 400" className="h-full w-full drop-shadow-[0_0_50px_rgba(212,175,55,0.45)]">
            <defs>
              <linearGradient id="torusA" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF2B2" />
                <stop offset="35%" stopColor="#D4AF37" />
                <stop offset="75%" stopColor="#8C6610" />
                <stop offset="100%" stopColor="#2A1E05" />
              </linearGradient>
            </defs>
            <path
              d="M 200,60 C 280,60 340,120 340,200 C 340,280 280,340 200,340 C 120,340 60,280 60,200 C 60,120 120,60 200,60 Z"
              fill="none"
              stroke="url(#torusA)"
              strokeWidth="54"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 3D gold torus — bottom left */}
        <div className="absolute -bottom-24 -left-24 h-[420px] w-[420px] opacity-25 animate-float-reverse">
          <svg viewBox="0 0 400 400" className="h-full w-full drop-shadow-[0_0_60px_rgba(212,175,55,0.35)]">
            <defs>
              <linearGradient id="torusB" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F9E8A2" />
                <stop offset="45%" stopColor="#D4AF37" />
                <stop offset="85%" stopColor="#6C4C09" />
                <stop offset="100%" stopColor="#140E02" />
              </linearGradient>
            </defs>
            <path
              d="M 200,80 C 265,80 320,135 320,200 C 320,265 265,320 200,320 C 135,320 80,265 80,200 C 80,135 135,80 200,80 Z"
              fill="none"
              stroke="url(#torusB)"
              strokeWidth="60"
            />
          </svg>
        </div>

        {/* Ambient glow orbs */}
        <div className="absolute left-1/3 top-1/4 h-[520px] w-[440px] rounded-full bg-gradient-to-tr from-gold-400/15 via-gold-500/8 to-transparent blur-[130px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 h-[420px] w-[380px] rounded-full bg-gradient-to-br from-amber-400/10 to-transparent blur-[140px]" />
      </div>

      {/* ── Header ── */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pb-2 pt-6 sm:px-8">
        <Link
          href="/"
          className="group inline-flex items-center transition-transform duration-200 hover:scale-105"
        >
          <span className="inline-flex items-center rounded-xl bg-[#0b0b0f] px-3.5 py-2.5 shadow-[0_6px_20px_-6px_rgba(0,0,0,0.4)]">
            <Image
              src="/logo.png"
              alt="CashBack Advertising Agency"
              width={160}
              height={55}
              className="h-7 w-auto object-contain sm:h-8"
              priority
            />
          </span>
        </Link>

        <Link
          href="/admin"
          className="glass-pill focus-gold group flex items-center gap-2 rounded-full px-4 py-2 text-xs font-mono tracking-wider text-gray-300 shadow-lg transition-all hover:border-gold-500/40 hover:text-gold-300"
        >
          <Lock className="h-3.5 w-3.5 text-gold-400 transition-transform group-hover:rotate-12" />
          <span className="font-semibold">Admin Portal</span>
          <ArrowUpRight className="h-3 w-3 text-gray-500 transition-colors group-hover:text-gold-400" />
        </Link>
      </header>

      {/* ── Form ── */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center justify-center px-3 py-6 sm:px-6 sm:py-10">
        {/* Intro */}
        <div className="mb-8 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-gold-400/90">
            Let&apos;s Work Together
          </p>
          <h1 className="mt-3 font-heading text-4xl font-bold leading-[1.05] text-white sm:text-5xl">
            Start a <span className="text-gold-gradient">Project</span>
          </h1>
        </div>

        <MultiStepInquiryForm />
      </div>

      {/* ── Footer ── */}
      <footer className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/[0.06] px-4 py-5 text-xs text-gray-500 sm:flex-row sm:px-8">
        <span className="inline-flex items-center rounded-lg bg-[#0b0b0f] px-3 py-2">
          <Image
            src="/logo.png"
            alt="CashBack"
            width={100}
            height={32}
            className="h-5 w-auto object-contain"
          />
        </span>
        <div className="flex items-center gap-4 font-mono text-[11px]">
          <span>CAIRO &bull; DUBAI</span>
          <span className="text-gray-700">|</span>
          <span>&copy; {new Date().getFullYear()} CashBack. All rights reserved.</span>
        </div>
      </footer>
    </main>
  );
}
