"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Check,
  Play,
  Layers2,
  MoveRight,
  ScanSearch,
  Code2,
  ChartNoAxesCombined,
  CloudCog,
  ScanEye,
  LockOpen,
  Hammer,
  MessagesSquare,
  UsersRound,
  BriefcaseBusiness,
  Star,
  ArrowLeft,
  Plus,
  X,
  Sparkles,
} from "lucide-react";

interface Story {
  quote: string;
  name: string;
  role: string;
  initials: string;
  color: string;
}

const stories: Story[] = [
  {
    quote:
      "“I came in thinking good design meant making things look polished. I left knowing how to ask better questions—and how to make something genuinely useful from the answers.”",
    name: "Tomi Ojo",
    role: "Product Design · Cohort 06",
    initials: "TO",
    color: "#c8aa82",
  },
  {
    quote:
      "“The best part was being trusted with real problems. I learned how to work through uncertainty, explain my decisions, and keep improving the thing I had made.”",
    name: "Chidi Okafor",
    role: "Software Engineering · Cohort 04",
    initials: "CO",
    color: "#9eafa0",
  },
  {
    quote:
      "“I used to look at dashboards and feel lost. Now I know how to find the question inside the data and tell a story that helps a team make a better decision.”",
    name: "Nneka Bello",
    role: "Data Analytics · Cohort 03",
    initials: "NB",
    color: "#c8a08e",
  },
];

interface ProgrammeDetail {
  id: string;
  title: string;
  category: string;
  duration: string;
  tuition: string;
  tuitionMinor: number;
  description: string;
  highlights: string[];
}

const programmesData: Record<string, ProgrammeDetail> = {
  product: {
    id: "product",
    title: "Product Design",
    category: "Design",
    duration: "8 months",
    tuition: "₦480,000",
    tuitionMinor: 48000000,
    description:
      "A practical, mentor-led programme in research, interaction design, prototyping, and portfolio storytelling. Learn to make digital products that feel clear, useful, and human.",
    highlights: [
      "User research & design systems",
      "Figma component architecture & tokens",
      "Interactive micro-prototyping",
      "Portfolio case study reviews",
    ],
  },
  software: {
    id: "software",
    title: "Software Engineering",
    category: "Technology",
    duration: "10 months",
    tuition: "₦650,000",
    tuitionMinor: 65000000,
    description:
      "Build reliable web applications through project-based practice, code review, and collaborative problem solving. Master systems architecture from first principles.",
    highlights: [
      "Full-stack Go & TypeScript architecture",
      "Distributed consensus, caching & queues",
      "PostgreSQL query optimization & WAL",
      "Production CI/CD & zero-downtime deploy",
    ],
  },
  data: {
    id: "data",
    title: "Data Analytics",
    category: "Data",
    duration: "6 months",
    tuition: "₦350,000",
    tuitionMinor: 35000000,
    description:
      "Develop the analytical thinking and communication skills to turn messy information into confident decisions. Ask sharper questions, find patterns, communicate what matters.",
    highlights: [
      "SQL data warehouse modeling",
      "Python data pipelines & pandas",
      "Statistical inference & regression",
      "Executive storytelling & visual dashboards",
    ],
  },
};

const faqs = [
  {
    q: "Who are the programmes for?",
    a: "Our programmes are for curious, motivated people who want to build practical skills—whether you’re starting out, changing direction, or ready to deepen what you already know. Each programme explains prerequisites clearly.",
  },
  {
    q: "Do I need experience before applying?",
    a: "It depends on the programme. We value curiosity, commitment, and how you think about problems. Check the programme details for specific intake requirements and assessment materials.",
  },
  {
    q: "How much time should I set aside?",
    a: "Programmes combine guided lessons, live clinics, independent practice, and project work. The weekly commitment varies by programme (12–18 hours/week); we share the expected schedule before you apply.",
  },
  {
    q: "Can I pay tuition in instalments?",
    a: "Yes. Flexible instalment terms are available for all open cohorts. Your initial payment reserves your seat, and remaining installments follow the academic schedule with built-in grace periods.",
  },
  {
    q: "What happens after I apply?",
    a: "You’ll receive a secure magic link to complete your application. Once submitted, your seat is temporarily held for 30 minutes while you complete checkout. You can save your draft and resume anytime.",
  },
];

export default function HomePage() {
  const [activeStoryIndex, setActiveStoryIndex] = React.useState(0);
  const [selectedProgramme, setSelectedProgramme] = React.useState<ProgrammeDetail | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = React.useState<number | null>(0);

  const currentStory = stories[activeStoryIndex];

  const handleNextStory = () => {
    setActiveStoryIndex((prev) => (prev + 1) % stories.length);
  };

  const handlePrevStory = () => {
    setActiveStoryIndex((prev) => (prev - 1 + stories.length) % stories.length);
  };

  return (
    <div className="flex flex-col bg-[#f8f7f4] text-[#1e211e] dark:bg-[#141612] dark:text-[#eeeDE7] selection:bg-[#c39a3b]/30">
      {/* Top Notification Announcement Bar */}
      <div className="bg-[#20231f] px-4 py-2.5 text-center text-[11px] font-medium tracking-wide text-white sm:text-xs">
        Applications for the November 2026 cohort are open{" "}
        <span className="mx-1 text-[#e4c676]">·</span>
        <a
          href="#programmes"
          className="underline decoration-white/40 underline-offset-4 hover:text-[#e4c676] transition-colors"
        >
          Explore programmes <span aria-hidden="true">↗</span>
        </a>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#f8f7f4] dark:bg-[#141612] border-b border-[#e9e6df] dark:border-[#34362f]">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:grid-cols-[1.04fr_.96fr] lg:gap-14 lg:pb-24 lg:pt-24">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e7e2d7] bg-white/70 px-3.5 py-1.5 text-[11px] font-semibold text-[#66665e] dark:border-[#383a32] dark:bg-[#1d201b] dark:text-[#b5b4aa] shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b48b32]"></span>
              Practical learning. Real momentum.
            </div>

            <h1 className="font-display max-w-[680px] text-[40px] font-extrabold leading-[1.06] tracking-[-0.055em] text-[#20231f] dark:text-[#f1efe8] sm:text-[54px] lg:text-[64px]">
              Make your next move{" "}
              <span className="relative inline-block whitespace-nowrap">
                count
                <span className="absolute -bottom-1 left-0 -z-0 h-[9px] w-full bg-[#e8d7a7]/70 dark:bg-[#b48b32]/30 sm:bottom-0 sm:h-3"></span>
              </span>
              <span className="text-[#b48b32]">.</span>
            </h1>

            <p className="mt-6 max-w-[540px] text-[15px] leading-[1.8] text-[#696a62] dark:text-[#b5b4aa] sm:text-[16px]">
              Build the skills to do meaningful work in design, technology, and data. Learn with practitioners, make things that matter, and leave with work you’re proud to show.
            </p>

            <div id="apply" className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#programmes"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#c39a3b] px-6 text-sm font-bold text-[#20231f] shadow-[0_3px_0_#98762c] transition duration-150 hover:-translate-y-0.5 hover:bg-[#d0a94e] hover:shadow-[0_4px_0_#98762c] active:translate-y-0 active:shadow-[0_1px_0_#98762c]"
              >
                Find your programme <ArrowRight className="h-4 w-4" />
              </a>
              <button
                onClick={() => {
                  document.getElementById("approach")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-[#56584f] dark:text-[#d8d7ce] transition hover:bg-white dark:hover:bg-[#1d201b]"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full border border-[#d8d5cd] dark:border-[#383a32]">
                  <Play className="ml-0.5 h-3 w-3 fill-current text-[#b48b32]" />
                </span>
                How learning works
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#e7e3dc] dark:border-[#34362f] pt-6 text-[11px] font-medium text-[#74746c] dark:text-[#aaa99f]">
              <span className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#8b712e]" />
                Learn by making
              </span>
              <span className="h-1 w-1 rounded-full bg-[#c8c4ba] dark:bg-[#4a4c44]"></span>
              <span className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#8b712e]" />
                Mentorship that moves you
              </span>
              <span className="h-1 w-1 rounded-full bg-[#c8c4ba] dark:bg-[#4a4c44]"></span>
              <span className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-[#8b712e]" />
                Work worth sharing
              </span>
            </div>
          </div>

          {/* Right Card: Studio Diagram */}
          <div className="relative mx-auto w-full max-w-[570px] lg:max-w-none">
            <div className="absolute -right-4 -top-5 h-36 w-36 rounded-full border border-[#ded6c4] dark:border-[#34362f] sm:-right-7 sm:-top-8 sm:h-48 sm:w-48 pointer-events-none"></div>
            <div className="absolute -bottom-5 -left-5 h-28 w-28 rounded-full border border-[#ded6c4] dark:border-[#34362f] pointer-events-none"></div>

            <div className="grain line-art relative min-h-[420px] overflow-hidden rounded-[20px] bg-[#222620] p-5 text-white shadow-[0_28px_70px_-34px_rgba(32,35,31,0.48)] sm:min-h-[500px] sm:p-7 border border-white/10">
              {/* Ambient Blurs */}
              <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full bg-[#c39a3b]/15 blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#829286]/15 blur-3xl pointer-events-none"></div>

              <div className="relative flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[.16em] text-white/45">
                  A learning path, made real
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.06] px-2.5 py-1 text-[9px] text-white/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#c9a445]"></span>
                  Project studio
                </span>
              </div>

              {/* 4-Step Diagram */}
              <div className="relative mt-8 grid grid-cols-[1fr_44px_1fr] items-center gap-2 sm:mt-10 sm:grid-cols-[1fr_58px_1fr] sm:gap-3">
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-white/[.06] p-3.5 backdrop-blur sm:p-4">
                    <span className="text-[8px] font-semibold uppercase tracking-wider text-[#d6bd7a]">
                      01 · Discover
                    </span>
                    <p className="mt-1.5 text-[11px] font-semibold sm:text-xs">
                      Understand the people
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex -space-x-1.5">
                        <span className="h-5 w-5 rounded-full border-2 border-[#30342d] bg-[#b78e79]"></span>
                        <span className="h-5 w-5 rounded-full border-2 border-[#30342d] bg-[#e0c7a0]"></span>
                        <span className="h-5 w-5 rounded-full border-2 border-[#30342d] bg-[#809285]"></span>
                      </div>
                      <span className="text-[8px] text-white/45">Listen before solving</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[.06] p-3.5 backdrop-blur sm:p-4">
                    <span className="text-[8px] font-semibold uppercase tracking-wider text-[#d6bd7a]">
                      02 · Shape
                    </span>
                    <p className="mt-1.5 text-[11px] font-semibold sm:text-xs">
                      Make ideas tangible
                    </p>
                    <div className="mt-3 flex gap-1.5">
                      <span className="h-7 flex-1 rounded-md bg-[#c39a3b]/80"></span>
                      <span className="h-7 flex-1 rounded-md bg-[#a5b0a1]/80"></span>
                      <span className="h-7 flex-1 rounded-md bg-[#d8cfb7]/80"></span>
                      <span className="h-7 flex-1 rounded-md border border-white/10"></span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center gap-14 text-[#c39a3b]">
                  <MoveRight className="h-5 w-5" />
                  <MoveRight className="h-5 w-5" />
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-white/[.06] p-3.5 backdrop-blur sm:p-4">
                    <span className="text-[8px] font-semibold uppercase tracking-wider text-[#d6bd7a]">
                      03 · Build
                    </span>
                    <p className="mt-1.5 text-[11px] font-semibold sm:text-xs">
                      Test, learn, improve
                    </p>
                    <div className="mt-3 rounded-md border border-white/10 bg-[#141713]/70 p-2">
                      <div className="flex gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#c39a3b]"></span>
                        <span className="h-1.5 w-1.5 rounded-full bg-white/20"></span>
                        <span className="h-1.5 w-1.5 rounded-full bg-white/20"></span>
                      </div>
                      <div className="mt-2 h-6 rounded bg-gradient-to-r from-[#c39a3b]/30 via-[#9aa794]/30 to-transparent"></div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#c39a3b]/30 bg-[#c39a3b]/10 p-3.5 backdrop-blur sm:p-4">
                    <span className="text-[8px] font-semibold uppercase tracking-wider text-[#e1c979]">
                      04 · Share
                    </span>
                    <p className="mt-1.5 text-[11px] font-semibold sm:text-xs">
                      Show what you can do
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="grid h-6 w-6 place-items-center rounded-md bg-[#c39a3b] text-[#222620]">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-[8px] text-white/55">
                        A portfolio with a point of view
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative mt-8 flex items-center justify-between border-t border-white/10 pt-4 sm:mt-9">
                <div>
                  <span className="text-[8px] uppercase tracking-[.15em] text-white/40">
                    Your work is the proof
                  </span>
                  <p className="mt-1 text-[10px] font-medium text-white/80">
                    Practice → feedback → progress
                  </p>
                </div>
                <div className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-[#d8bf7e]">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <div className="absolute -bottom-4 right-5 flex items-center gap-2 rounded-xl border border-[#e5e1d9] bg-white dark:border-[#383a32] dark:bg-[#1d201b] px-3.5 py-2.5 shadow-lg sm:right-8">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#f1eee5] dark:bg-[#292b24] text-[#8f732f]">
                <Layers2 className="h-3.5 w-3.5" />
              </span>
              <span>
                <b className="block text-[10px] text-[#20231f] dark:text-[#f1efe8]">Built around real work</b>
                <small className="text-[8px] text-[#85847c] dark:text-[#aaa99f]">Not just another video course</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Four Verbs Value Bar */}
      <section className="border-y border-[#e9e6df] dark:border-[#34362f] bg-white/55 dark:bg-[#141612]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-y-6 px-5 py-7 sm:px-8 md:grid-cols-4 md:py-8">
          <div className="border-r border-[#e9e6df] dark:border-[#34362f] px-3 sm:px-6">
            <p className="font-display text-[20px] font-bold tracking-[-.05em] sm:text-[25px] text-[#20231f] dark:text-[#f1efe8]">
              Make
            </p>
            <p className="mt-1 text-[11px] text-[#77776f] dark:text-[#b5b4aa]">
              real projects, with purpose
            </p>
          </div>
          <div className="px-3 sm:border-r sm:border-[#e9e6df] dark:sm:border-[#34362f] sm:px-6">
            <p className="font-display text-[20px] font-bold tracking-[-.05em] sm:text-[25px] text-[#20231f] dark:text-[#f1efe8]">
              Learn
            </p>
            <p className="mt-1 text-[11px] text-[#77776f] dark:text-[#b5b4aa]">
              alongside working practitioners
            </p>
          </div>
          <div className="border-r border-[#e9e6df] dark:border-[#34362f] px-3 sm:px-6">
            <p className="font-display text-[20px] font-bold tracking-[-.05em] sm:text-[25px] text-[#20231f] dark:text-[#f1efe8]">
              Grow
            </p>
            <p className="mt-1 text-[11px] text-[#77776f] dark:text-[#b5b4aa]">
              with useful, human feedback
            </p>
          </div>
          <div className="px-3 sm:px-6">
            <p className="font-display text-[20px] font-bold tracking-[-.05em] sm:text-[25px] text-[#20231f] dark:text-[#f1efe8]">
              Show
            </p>
            <p className="mt-1 text-[11px] text-[#77776f] dark:text-[#b5b4aa]">
              the work you can do
            </p>
          </div>
        </div>
      </section>

      {/* Programmes Section */}
      <section id="programmes" className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#a17e2d]">
              Find your direction
            </p>
            <h2 className="font-display mt-3 max-w-xl text-[30px] font-bold leading-tight tracking-[-.055em] sm:text-[40px] text-[#20231f] dark:text-[#f1efe8]">
              A skill is a start.<br className="hidden sm:block" /> Build a body of work.
            </h2>
          </div>
          <p className="max-w-sm text-[13px] leading-6 text-[#73736b] dark:text-[#b5b4aa]">
            Small cohorts, thoughtful teaching, and practical challenges designed to take you from curious to capable.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {/* Card 1: Product Design */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8e5de] dark:border-[#383a32] bg-white dark:bg-[#1d201b] transition duration-200 hover:-translate-y-1 hover:border-[#d5c9a8] hover:shadow-[0_16px_45px_-28px_rgba(32,35,31,.35)] shadow-xs">
            <div className="relative h-[180px] overflow-hidden bg-[#e9e6dc] dark:bg-[#252822] p-5">
              <div className="absolute -right-6 -top-12 h-48 w-48 rounded-full border border-[#b9b2a1]/40"></div>
              <div className="absolute right-7 top-8 h-32 w-32 rounded-full border border-[#b9b2a1]/40"></div>
              <div className="absolute bottom-4 left-5 flex h-24 w-36 rotate-[-5deg] flex-col justify-between rounded-lg border border-[#cec6b5] bg-[#f8f7f2] dark:bg-[#1d201b] dark:border-[#383a32] p-3 shadow-md transition group-hover:rotate-[-2deg]">
                <span className="text-[7px] font-bold uppercase tracking-widest text-[#938668]">
                  Field notes · 01
                </span>
                <div>
                  <span className="block h-1 w-16 rounded bg-[#bbb5a8]"></span>
                  <span className="mt-1.5 block h-1 w-24 rounded bg-[#d4d0c5]"></span>
                  <span className="mt-1.5 block h-1 w-20 rounded bg-[#d4d0c5]"></span>
                </div>
                <span className="self-end text-[7px] text-[#9c8a5c]">Listen closely.</span>
              </div>
              <div className="absolute bottom-6 right-6 grid h-12 w-12 place-items-center rounded-full bg-[#c39a3b] text-[#242620] shadow-lg">
                <ScanSearch className="h-5 w-5" />
              </div>
              <span className="absolute right-4 top-4 rounded-full bg-white/90 dark:bg-[#141612]/90 px-2.5 py-1 text-[9px] font-semibold text-[#585950] dark:text-[#b5b4aa]">
                8 months
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold uppercase tracking-[.13em] text-[#a17e2d]">
                  Design
                </span>
                <span className="rounded-md bg-[#f5f2e9] dark:bg-[#292b24] px-2 py-0.5 text-[9px] font-semibold text-[#7b6734] dark:text-[#d8bf7e]">
                  Applications open
                </span>
              </div>

              <h3 className="font-display mt-3 text-[19px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                Product Design
              </h3>
              <p className="mt-2 flex-1 text-[12px] leading-relaxed text-[#73736b] dark:text-[#b5b4aa]">
                Research, interaction, and visual craft. Learn to make digital products that feel clear, useful, and human.
              </p>

              <div className="mt-6 flex items-end justify-between border-t border-[#efede7] dark:border-[#34362f] pt-4">
                <div>
                  <span className="block text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                    Illustrative tuition
                  </span>
                  <strong className="font-display mt-0.5 block text-[16px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                    ₦480,000
                  </strong>
                  <span className="text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                    Payment plans available
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedProgramme(programmesData.product)}
                    className="flex items-center gap-1 text-[11px] font-bold text-[#282a24] dark:text-[#e7e4da] hover:text-[#a17e2d] px-2.5 py-1.5 rounded-lg border border-[#dcd9d1] dark:border-[#383a32]"
                  >
                    Details <ArrowUpRight className="h-3 w-3" />
                  </button>
                  <Link
                    href="/apply"
                    className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#c39a3b] text-[#20231f] px-3 py-1.5 rounded-lg hover:bg-[#d0a94e] shadow-xs"
                  >
                    Apply
                  </Link>
                </div>
              </div>
            </div>
          </article>

          {/* Card 2: Software Engineering */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8e5de] dark:border-[#383a32] bg-white dark:bg-[#1d201b] transition duration-200 hover:-translate-y-1 hover:border-[#c7d0c4] hover:shadow-[0_16px_45px_-28px_rgba(32,35,31,.35)] shadow-xs">
            <div className="relative h-[180px] overflow-hidden bg-[#e5e9e4] dark:bg-[#202621] p-5">
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    "linear-gradient(#899488 1px,transparent 1px),linear-gradient(90deg,#899488 1px,transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              ></div>
              <div className="absolute left-8 top-9 h-24 w-24 rounded-full border-[14px] border-[#8c9b8d]/60 transition group-hover:rotate-12"></div>
              <div className="absolute left-[92px] top-[57px] h-16 w-16 rounded-full border-[10px] border-[#c39a3b]"></div>
              <div className="absolute right-8 top-8 grid h-[76px] w-[76px] place-items-center rounded-xl bg-[#272c27] text-[#d9ddcf] shadow-xl">
                <Code2 className="h-7 w-7 text-[#c39a3b]" />
              </div>
              <span className="absolute right-4 top-4 rounded-full bg-white/90 dark:bg-[#141612]/90 px-2.5 py-1 text-[9px] font-semibold text-[#585950] dark:text-[#b5b4aa]">
                10 months
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold uppercase tracking-[.13em] text-[#66816b]">
                  Technology
                </span>
                <span className="rounded-md bg-[#edf2ed] dark:bg-[#1e2720] px-2 py-0.5 text-[9px] font-semibold text-[#55715a] dark:text-[#7ba681]">
                  Applications open
                </span>
              </div>

              <h3 className="font-display mt-3 text-[19px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                Software Engineering
              </h3>
              <p className="mt-2 flex-1 text-[12px] leading-relaxed text-[#73736b] dark:text-[#b5b4aa]">
                Build reliable web applications from first principles, with the habits and collaboration skills engineering teams value.
              </p>

              <div className="mt-6 flex items-end justify-between border-t border-[#efede7] dark:border-[#34362f] pt-4">
                <div>
                  <span className="block text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                    Illustrative tuition
                  </span>
                  <strong className="font-display mt-0.5 block text-[16px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                    ₦650,000
                  </strong>
                  <span className="text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                    Payment plans available
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedProgramme(programmesData.software)}
                    className="flex items-center gap-1 text-[11px] font-bold text-[#282a24] dark:text-[#e7e4da] hover:text-[#66816b] px-2.5 py-1.5 rounded-lg border border-[#dcd9d1] dark:border-[#383a32]"
                  >
                    Details <ArrowUpRight className="h-3 w-3" />
                  </button>
                  <Link
                    href="/apply"
                    className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#c39a3b] text-[#20231f] px-3 py-1.5 rounded-lg hover:bg-[#d0a94e] shadow-xs"
                  >
                    Apply
                  </Link>
                </div>
              </div>
            </div>
          </article>

          {/* Card 3: Data Analytics */}
          <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8e5de] dark:border-[#383a32] bg-white dark:bg-[#1d201b] transition duration-200 hover:-translate-y-1 hover:border-[#d6c7bd] hover:shadow-[0_16px_45px_-28px_rgba(32,35,31,.35)] shadow-xs">
            <div className="relative h-[180px] overflow-hidden bg-[#ebe5e1] dark:bg-[#282320] p-5">
              <div className="absolute -bottom-16 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full border border-[#bda99c]/40"></div>
              <div className="absolute -bottom-9 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full border border-[#bda99c]/40"></div>
              <div className="absolute bottom-6 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full border border-[#bda99c]/40"></div>
              <div className="absolute left-7 top-8 grid h-12 w-12 place-items-center rounded-full bg-[#9b7869] text-white shadow-lg">
                <ChartNoAxesCombined className="h-5 w-5" />
              </div>
              <div className="absolute right-8 top-8 rounded-lg bg-white/75 dark:bg-[#1d201b]/80 p-2.5 shadow">
                <div className="flex h-10 items-end gap-1.5">
                  <span className="h-4 w-2 rounded-t bg-[#9b7869]"></span>
                  <span className="h-7 w-2 rounded-t bg-[#c39a3b]"></span>
                  <span className="h-5 w-2 rounded-t bg-[#899688]"></span>
                  <span className="h-9 w-2 rounded-t bg-[#5a6458]"></span>
                </div>
              </div>
              <span className="absolute right-4 top-4 rounded-full bg-white/90 dark:bg-[#141612]/90 px-2.5 py-1 text-[9px] font-semibold text-[#585950] dark:text-[#b5b4aa]">
                6 months
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold uppercase tracking-[.13em] text-[#936e5e]">
                  Data
                </span>
                <span className="rounded-md bg-[#f5efeb] dark:bg-[#2c2320] px-2 py-0.5 text-[9px] font-semibold text-[#8d6757] dark:text-[#c49280]">
                  Applications open
                </span>
              </div>

              <h3 className="font-display mt-3 text-[19px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                Data Analytics
              </h3>
              <p className="mt-2 flex-1 text-[12px] leading-relaxed text-[#73736b] dark:text-[#b5b4aa]">
                Turn messy information into clear decisions. Ask sharper questions, find patterns, communicate what matters.
              </p>

              <div className="mt-6 flex items-end justify-between border-t border-[#efede7] dark:border-[#34362f] pt-4">
                <div>
                  <span className="block text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                    Illustrative tuition
                  </span>
                  <strong className="font-display mt-0.5 block text-[16px] font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
                    ₦350,000
                  </strong>
                  <span className="text-[9px] text-[#85847b] dark:text-[#aaa99f]">
                    Payment plans available
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedProgramme(programmesData.data)}
                    className="flex items-center gap-1 text-[11px] font-bold text-[#282a24] dark:text-[#e7e4da] hover:text-[#936e5e] px-2.5 py-1.5 rounded-lg border border-[#dcd9d1] dark:border-[#383a32]"
                  >
                    Details <ArrowUpRight className="h-3 w-3" />
                  </button>
                  <Link
                    href="/apply"
                    className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#c39a3b] text-[#20231f] px-3 py-1.5 rounded-lg hover:bg-[#d0a94e] shadow-xs"
                  >
                    Apply
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/academy"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dcd9d1] dark:border-[#383a32] bg-transparent px-5 py-2.5 text-xs font-semibold text-[#45473f] dark:text-[#d8d7ce] transition hover:border-[#b9a66e] hover:bg-white dark:hover:bg-[#1d201b]"
          >
            <span>See all open cohort cohorts</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Break-It Labs Section */}
      <section id="labs" className="border-y border-[#e9e6df] dark:border-[#34362f] bg-white/55 dark:bg-[#141612]">
        <div className="mx-auto grid max-w-[1280px] gap-9 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#a17e2d]">
              Open to everyone
            </p>
            <h2 className="font-display mt-3 text-[30px] font-bold leading-tight tracking-[-.055em] sm:text-[38px] text-[#20231f] dark:text-[#f1efe8]">
              Try a Break-It Lab.
            </h2>
            <p className="mt-4 max-w-lg text-[13px] leading-6 text-[#73736b] dark:text-[#b5b4aa]">
              Short, hands-on challenges that invite you to explore how systems work—and how they fail. Read the challenge, inspect the clues, and compare your thinking with the community. No enrollment needed.
            </p>
            <Link
              href="/academy"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg border border-[#dcd9d1] dark:border-[#383a32] px-4 text-xs font-bold text-[#34362f] dark:text-[#d8d7ce] hover:border-[#b9a66e] hover:bg-white dark:hover:bg-[#1d201b]"
            >
              Explore public labs <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-xl border border-[#e8e5de] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-[#e9e3d2] dark:bg-[#2c271d] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#826a2e] dark:text-[#d8bf7e]">
                  Cloud Native
                </span>
                <CloudCog className="h-4 w-4 text-[#8e7946]" />
              </div>
              <h3 className="mt-4 text-[13px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                The runaway deployment
              </h3>
              <p className="mt-1.5 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Trace a Kubernetes rollout that keeps restarting. Find the signal in the container logs.
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-[#e8e5de] dark:border-[#34362f] pt-3 text-[10px] text-[#85847b] dark:text-[#aaa99f]">
                <span>15–20 minutes</span>
                <span className="flex items-center gap-1 text-[#8b712e]">
                  <LockOpen className="h-3 w-3" />
                  Public
                </span>
              </div>
            </article>

            <article className="rounded-xl border border-[#e8e5de] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-[#e3e9e2] dark:bg-[#1e2720] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#55715a] dark:text-[#7ba681]">
                  Product thinking
                </span>
                <ScanEye className="h-4 w-4 text-[#66816b]" />
              </div>
              <h3 className="mt-4 text-[13px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                The confusing checkout
              </h3>
              <p className="mt-1.5 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Spot the hidden friction in a high-dropoff flow and suggest a more resilient UX path.
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-[#e8e5de] dark:border-[#34362f] pt-3 text-[10px] text-[#85847b] dark:text-[#aaa99f]">
                <span>10–15 minutes</span>
                <span className="flex items-center gap-1 text-[#8b712e]">
                  <LockOpen className="h-3 w-3" />
                  Public
                </span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Alumni Community Section */}
      <section id="alumni" className="mx-auto max-w-[1280px] px-5 pb-8 pt-20 sm:px-8 sm:pt-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#a17e2d]">
              Alumni community
            </p>
            <h2 className="font-display mt-3 text-[30px] font-bold tracking-[-.055em] sm:text-[40px] text-[#20231f] dark:text-[#f1efe8]">
              Meet the people who learned here.
            </h2>
          </div>
          <Link
            href="/academy"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#34362f] dark:text-[#d8d7ce] hover:text-[#9a741d]"
          >
            Browse all alumni <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <p className="mt-3 max-w-xl text-[13px] leading-6 text-[#73736b] dark:text-[#b5b4aa]">
          A community of engineers and creators putting their skills to work across the region. Browse alumni profiles and follow the careers they’re building.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="group flex items-center gap-4 rounded-xl border border-[#e8e5de] dark:border-[#34362f] bg-white dark:bg-[#1d201b] p-5 transition hover:-translate-y-0.5 hover:border-[#d5c9a8] hover:shadow-md">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e6e1d4] dark:bg-[#343026] text-xs font-bold text-[#655735] dark:text-[#d8bf7e]">
              EA
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Eniola Adebayo
              </span>
              <span className="mt-0.5 block text-[10px] text-[#77776f] dark:text-[#b5b4aa]">
                Product Design · Cohort 05
              </span>
              <span className="mt-1 block text-[10px] font-semibold text-[#9a792d]">
                Alumni profile
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#9b998f] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#8f7128]" />
          </div>

          <div className="group flex items-center gap-4 rounded-xl border border-[#e8e5de] dark:border-[#383a32] bg-white dark:bg-[#1d201b] p-5 transition hover:-translate-y-0.5 hover:border-[#c7d0c4] hover:shadow-md">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e3e9e2] dark:bg-[#202c22] text-xs font-bold text-[#4f6b54] dark:text-[#7ba681]">
              KN
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Kelechi Nwosu
              </span>
              <span className="mt-0.5 block text-[10px] text-[#77776f] dark:text-[#b5b4aa]">
                Data Analytics · Cohort 03
              </span>
              <span className="mt-1 block text-[10px] font-semibold text-[#66816b]">
                Alumni profile
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#9b998f] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#66816b]" />
          </div>

          <div className="group flex items-center gap-4 rounded-xl border border-[#e8e5de] dark:border-[#383a32] bg-white dark:bg-[#1d201b] p-5 transition hover:-translate-y-0.5 hover:border-[#d6c7bd] hover:shadow-md">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#e9e3df] dark:bg-[#342a25] text-xs font-bold text-[#805f51] dark:text-[#c49280]">
              SE
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Samuel Eze
              </span>
              <span className="mt-0.5 block text-[10px] text-[#77776f] dark:text-[#b5b4aa]">
                Software Engineering · Cohort 02
              </span>
              <span className="mt-1 block text-[10px] font-semibold text-[#936e5e]">
                Alumni profile
              </span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#9b998f] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#936e5e]" />
          </div>
        </div>
      </section>

      {/* The Kybern Way / Our Approach */}
      <section id="approach" className="bg-[#eae9e2] dark:bg-[#20231f]">
        <div className="mx-auto grid max-w-[1280px] gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[.88fr_1.12fr] lg:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#8a702e]">
              The Kybern way
            </p>
            <h2 className="font-display mt-3 text-[30px] font-bold leading-tight tracking-[-.055em] sm:text-[40px] text-[#20231f] dark:text-[#f1efe8]">
              Learning should change what you can do.
            </h2>
            <p className="mt-5 max-w-md text-[13px] leading-6 text-[#6c6d65] dark:text-[#b5b4aa]">
              The best learning is active, social, and connected to the work itself. That’s why every programme pairs clear teaching with practice, feedback, and room to find your own way.
            </p>
            <a
              href="#alumni"
              className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-[#34362f] dark:text-[#d8d7ce] hover:text-[#9a741d]"
            >
              See where learning can take you <ArrowDownRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-xl border border-[#dddbd2] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 shadow-xs">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#e9e3d2] dark:bg-[#2c271d] text-[#826a2e] dark:text-[#d8bf7e]">
                <Hammer className="h-4 w-4" />
              </span>
              <h3 className="mt-4 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Learn through practice
              </h3>
              <p className="mt-2 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Work through real briefs and guided exercises. Build confidence by making, not only watching.
              </p>
            </article>

            <article className="rounded-xl border border-[#dddbd2] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 sm:translate-y-6 shadow-xs">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#e3e9e2] dark:bg-[#1e2720] text-[#55715a] dark:text-[#7ba681]">
                <MessagesSquare className="h-4 w-4" />
              </span>
              <h3 className="mt-4 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Get feedback that helps
              </h3>
              <p className="mt-2 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Instructors and peers help you see what’s working and what to try next.
              </p>
            </article>

            <article className="rounded-xl border border-[#dddbd2] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 shadow-xs">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#ebe1dc] dark:bg-[#342a25] text-[#936e5e] dark:text-[#c49280]">
                <UsersRound className="h-4 w-4" />
              </span>
              <h3 className="mt-4 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Grow with a cohort
              </h3>
              <p className="mt-2 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Find your people, share ideas, and keep each other moving when the work gets challenging.
              </p>
            </article>

            <article className="rounded-xl border border-[#dddbd2] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 sm:translate-y-6 shadow-xs">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#e9e3d2] dark:bg-[#2c271d] text-[#826a2e] dark:text-[#d8bf7e]">
                <BriefcaseBusiness className="h-4 w-4" />
              </span>
              <h3 className="mt-4 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Leave with proof
              </h3>
              <p className="mt-2 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Finish with a portfolio of considered work and a clear story about how you made it.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Community Testimonials Carousel */}
      <section id="stories" className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[.72fr_1.28fr] lg:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#a17e2d]">
              From the community
            </p>
            <h2 className="font-display mt-3 text-[30px] font-bold leading-tight tracking-[-.055em] sm:text-[40px] text-[#20231f] dark:text-[#f1efe8]">
              A better kind of progress.
            </h2>
            <p className="mt-4 max-w-sm text-[13px] leading-6 text-[#73736b] dark:text-[#b5b4aa]">
              It’s not about having it all figured out. It’s about having the support and practice to take your next step.
            </p>
            <div className="mt-7 flex items-center gap-2">
              <button
                onClick={handlePrevStory}
                className="grid h-10 w-10 place-items-center rounded-full border border-[#dcd9d1] dark:border-[#383a32] hover:bg-white dark:hover:bg-[#1d201b] transition-colors"
                aria-label="Previous story"
              >
                <ArrowLeft className="h-4 w-4 text-[#20231f] dark:text-[#f1efe8]" />
              </button>
              <button
                onClick={handleNextStory}
                className="grid h-10 w-10 place-items-center rounded-full border border-[#dcd9d1] dark:border-[#383a32] hover:bg-white dark:hover:bg-[#1d201b] transition-colors"
                aria-label="Next story"
              >
                <ArrowRight className="h-4 w-4 text-[#20231f] dark:text-[#f1efe8]" />
              </button>
              <span className="ml-3 text-[11px] font-mono text-[#8a8981]">
                0{activeStoryIndex + 1} / 0{stories.length}
              </span>
            </div>
          </div>

          <article className="relative overflow-hidden rounded-2xl bg-[#222620] p-7 text-white sm:p-10 shadow-xl border border-white/10">
            <span className="font-display absolute -right-6 -top-14 text-[220px] font-bold leading-none text-white/[.04] pointer-events-none select-none">
              “
            </span>
            <div className="relative">
              <div className="flex gap-1 text-[#d1b461]" aria-label="5 out of 5 stars">
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
                <Star className="h-3.5 w-3.5 fill-current" />
              </div>

              <blockquote className="font-display mt-6 max-w-2xl text-[18px] font-medium leading-[1.6] tracking-[-.025em] sm:text-[23px] text-white/95">
                {currentStory.quote}
              </blockquote>

              <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-5">
                <span
                  className="grid h-10 w-10 place-items-center rounded-full text-xs font-bold text-[#252720]"
                  style={{ backgroundColor: currentStory.color }}
                >
                  {currentStory.initials}
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-white">{currentStory.name}</p>
                  <p className="mt-0.5 text-[10px] text-white/50">{currentStory.role}</p>
                </div>
                <span className="ml-auto hidden rounded-full border border-white/10 px-3 py-1 text-[9px] text-white/60 sm:block">
                  Learner story
                </span>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Gold Banner */}
      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="grain relative mx-auto max-w-[1280px] overflow-hidden rounded-2xl bg-[#c39a3b] px-6 py-10 sm:px-10 sm:py-12 lg:px-14 shadow-lg">
          <div className="absolute -right-20 -top-40 h-96 w-96 rounded-full border border-[#755c24]/20 pointer-events-none"></div>
          <div className="absolute -right-4 -top-24 h-72 w-72 rounded-full border border-[#755c24]/20 pointer-events-none"></div>

          <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.17em] text-[#514321]">
                Your next step starts here
              </p>
              <h2 className="font-display mt-3 max-w-2xl text-[26px] font-bold leading-tight tracking-[-.05em] sm:text-[36px] text-[#20231f]">
                Curious about what you could make?
              </h2>
              <p className="mt-2.5 max-w-lg text-[13px] leading-relaxed text-[#514b3a]">
                Explore the programmes, meet the community, and find a path that feels like yours.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="#programmes"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#20231f] px-6 text-xs font-bold text-white transition hover:bg-[#343830] active:scale-[.98] shadow-md"
              >
                Explore programmes <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Admissions Roadmap */}
      <section id="admissions" className="bg-[#eae9e2] dark:bg-[#20231f]">
        <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#8a702e]">
              A clear path in
            </p>
            <h2 className="font-display mt-3 text-[30px] font-bold tracking-[-.055em] sm:text-[38px] text-[#20231f] dark:text-[#f1efe8]">
              From interested to enrolled.
            </h2>
            <p className="mt-3 text-[13px] leading-6 text-[#6c6d65] dark:text-[#b5b4aa]">
              You don’t need to have everything figured out before you begin. Here’s what applying looks like.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border border-[#dddbd2] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 shadow-xs">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#a17e2d]">
                01 · Explore
              </span>
              <h3 className="mt-3 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Find the right fit
              </h3>
              <p className="mt-2 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Compare what you’ll learn, weekly time commitment, cohort dates, and tuition before choosing a programme.
              </p>
            </article>

            <article className="rounded-xl border border-[#dddbd2] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 shadow-xs">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#a17e2d]">
                02 · Apply
              </span>
              <h3 className="mt-3 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Tell us about your goals
              </h3>
              <p className="mt-2 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Request a secure application link, complete your background profile, and save your progress automatically.
              </p>
            </article>

            <article className="rounded-xl border border-[#dddbd2] dark:border-[#383a32] bg-[#f8f7f4] dark:bg-[#1d201b] p-5 shadow-xs">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#a17e2d]">
                03 · Begin
              </span>
              <h3 className="mt-3 text-[14px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                Meet your cohort
              </h3>
              <p className="mt-2 text-[11px] leading-5 text-[#77776f] dark:text-[#b5b4aa]">
                Confirm your seat via Paystack checkout, set up your learner credentials, and attend the kickoff session.
              </p>
            </article>
          </div>

          <div className="mt-8">
            <Link
              href="/apply"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#20231f] text-white dark:bg-white dark:text-[#20231f] px-5 text-xs font-bold hover:bg-[#373b33] dark:hover:bg-white/90 shadow-sm"
            >
              Choose a programme & apply <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="border-t border-[#e9e6df] dark:border-[#34362f] bg-white/45 dark:bg-[#141612]">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[.75fr_1.25fr]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#a17e2d]">
              Good to know
            </p>
            <h2 className="font-display mt-3 text-[30px] font-bold tracking-[-.055em] sm:text-[38px] text-[#20231f] dark:text-[#f1efe8]">
              A few things you might be wondering.
            </h2>
            <p className="mt-4 text-[13px] leading-6 text-[#73736b] dark:text-[#b5b4aa]">
              Still have a question?{" "}
              <a
                className="font-semibold text-[#766026] dark:text-[#d8bf7e] underline decoration-[#cdbd91] underline-offset-4"
                href="mailto:admissions@kybern.io"
              >
                Talk to our team
              </a>
              .
            </p>
          </div>

          <div className="divide-y divide-[#e5e2da] dark:divide-[#34362f] border-y border-[#e5e2da] dark:border-[#34362f]">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="flex w-full cursor-pointer items-center justify-between gap-5 text-left text-[13px] font-semibold text-[#20231f] dark:text-[#f1efe8]"
                  >
                    <span>{faq.q}</span>
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#dfdcd4] dark:border-[#383a32] text-[#77776f] transition-transform duration-200 ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>
                  {isOpen && (
                    <p className="max-w-xl pr-10 pt-3 text-[12px] leading-relaxed text-[#73736b] dark:text-[#b5b4aa]">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Programme Details Modal */}
      {selectedProgramme && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setSelectedProgramme(null)}
        >
          <div
            className="relative w-full max-w-[480px] overflow-hidden rounded-2xl bg-[#fbfaf7] dark:bg-[#1d201b] p-6 sm:p-8 shadow-2xl border border-[#e8e5de] dark:border-[#383a32]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProgramme(null)}
              aria-label="Close dialog"
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-[#77776f] hover:bg-[#efede7] dark:hover:bg-[#292b24]"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#efeadc] dark:bg-[#2c271d] text-[#8b712e] dark:text-[#d8bf7e]">
              <Sparkles className="h-5 w-5" />
            </span>

            <p className="mt-4 text-[10px] font-bold uppercase tracking-[.16em] text-[#9a792d]">
              Programme overview · {selectedProgramme.category}
            </p>

            <h3 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#20231f] dark:text-[#f1efe8]">
              {selectedProgramme.title}
            </h3>

            <p className="mt-3 text-xs leading-relaxed text-[#77776f] dark:text-[#b5b4aa]">
              {selectedProgramme.description}
            </p>

            <div className="mt-4 rounded-xl bg-[#f0eee8] dark:bg-[#252822] p-4 text-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#20231f] dark:text-[#f1efe8]">
                <span>Duration: {selectedProgramme.duration}</span>
                <span>Tuition: {selectedProgramme.tuition}</span>
              </div>
              <ul className="space-y-1 text-[11px] text-[#77776f] dark:text-[#b5b4aa] pt-1">
                {selectedProgramme.highlights.map((h, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <Check className="h-3 w-3 text-[#b48b32] shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setSelectedProgramme(null)}
                className="h-11 flex-1 rounded-lg border border-[#dfdcd4] dark:border-[#383a32] text-xs font-semibold hover:bg-white dark:hover:bg-[#252822]"
              >
                Keep exploring
              </button>
              <Link
                href="/apply"
                className="h-11 flex-1 inline-flex items-center justify-center rounded-lg bg-[#c39a3b] text-xs font-bold text-[#20231f] hover:bg-[#d0a94e] shadow-xs"
              >
                Start application
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
