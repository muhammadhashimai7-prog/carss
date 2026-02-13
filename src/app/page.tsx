"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * LUXE DRIVE — Single-file Next.js + Tailwind + TS project
 * -------------------------------------------------------
 * ✔ All in src/app/page.tsx
 * ✔ 10 "pages" feel (views)
 * ✔ No external packages
 * ✔ Cinematic / premium UI
 * ✔ Fake login + dashboard
 * ✔ Booking flow + car details
 * ✔ LocalStorage: saved cars + bookings
 */

/* ----------------------------- Types ----------------------------- */

type View =
  | "home"
  | "cars"
  | "car"
  | "booking"
  | "pricing"
  | "reviews"
  | "faq"
  | "about"
  | "contact"
  | "login"
  | "dashboard";

type CarCategory = "Supercar" | "Luxury" | "SUV" | "Electric" | "Sports";

type Car = {
  id: string;
  name: string;
  brand: string;
  category: CarCategory;
  year: number;
  seats: number;
  topSpeed: number; // km/h
  zeroTo100: number; // sec
  power: number; // hp
  pricePerDay: number; // PKR
  deposit: number; // PKR
  rating: number; // 0..5
  featured?: boolean;
  hot?: boolean;
  image: string; // emoji / ascii icon
  gradient: string; // tailwind classes
  tags: string[];
  desc: string;
  specs: {
    transmission: "Auto" | "Manual";
    drivetrain: "RWD" | "AWD" | "FWD";
    fuel: "Petrol" | "Hybrid" | "Electric";
    mileage: string;
  };
};

type Booking = {
  id: string;
  carId: string;
  carName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  days: number;
  basePrice: number;
  addOns: {
    chauffeur: boolean;
    insurance: boolean;
    delivery: boolean;
  };
  addOnCost: number;
  total: number;
  customer: {
    name: string;
    phone: string;
    email: string;
    city: string;
  };
  createdAt: number;
  status: "Pending" | "Confirmed" | "Cancelled";
};

type ToastTone = "ok" | "warn" | "bad";

/* ----------------------------- Helpers ----------------------------- */

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function formatPKR(n: number) {
  // No Intl complexity; simple grouping
  const s = Math.round(n).toString();
  const parts: string[] = [];
  for (let i = s.length; i > 0; i -= 3) parts.unshift(s.slice(Math.max(0, i - 3), i));
  return `PKR ${parts.join(",")}`;
}

function formatCompact(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${n}`;
}

function daysBetweenInclusive(start: string, end: string) {
  // inclusive days
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.floor((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return diff + 1;
}

function safeDatePlus(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/* ----------------------------- Data ----------------------------- */

const BRAND = {
  name: "LUXE DRIVE",
  tagline: "Cinematic Car Rentals • Premium Experience",
  domain: "luxedrive.pk",
};

const CARS: Car[] = [
  {
    id: "c1",
    name: "Huracán EVO",
    brand: "Lamborghini",
    category: "Supercar",
    year: 2022,
    seats: 2,
    topSpeed: 325,
    zeroTo100: 2.9,
    power: 631,
    pricePerDay: 185000,
    deposit: 500000,
    rating: 4.9,
    featured: true,
    hot: true,
    image: "🟣",
    gradient:
      "from-fuchsia-500/20 via-purple-500/15 to-indigo-500/20",
    tags: ["V10", "Track", "Iconic", "Premium"],
    desc:
      "A cinematic supercar experience. Razor-sharp handling, breathtaking sound, and pure presence.",
    specs: {
      transmission: "Auto",
      drivetrain: "AWD",
      fuel: "Petrol",
      mileage: "6.5 km/l",
    },
  },
  {
    id: "c2",
    name: "911 Carrera S",
    brand: "Porsche",
    category: "Sports",
    year: 2021,
    seats: 4,
    topSpeed: 308,
    zeroTo100: 3.7,
    power: 443,
    pricePerDay: 145000,
    deposit: 400000,
    rating: 4.8,
    featured: true,
    image: "⚪",
    gradient:
      "from-white/10 via-slate-400/10 to-slate-700/20",
    tags: ["Balanced", "Daily", "Legend", "Precision"],
    desc:
      "The perfect blend of performance and elegance. A driver’s car with a luxury soul.",
    specs: {
      transmission: "Auto",
      drivetrain: "RWD",
      fuel: "Petrol",
      mileage: "9.2 km/l",
    },
  },
  {
    id: "c3",
    name: "Range Rover Vogue",
    brand: "Land Rover",
    category: "SUV",
    year: 2022,
    seats: 5,
    topSpeed: 225,
    zeroTo100: 6.1,
    power: 395,
    pricePerDay: 98000,
    deposit: 250000,
    rating: 4.7,
    featured: true,
    image: "🟩",
    gradient:
      "from-emerald-500/15 via-teal-500/10 to-slate-900/30",
    tags: ["Luxury SUV", "Comfort", "Commanding", "Premium"],
    desc:
      "The ultimate luxury SUV. Quiet cabin, commanding presence, and executive comfort.",
    specs: {
      transmission: "Auto",
      drivetrain: "AWD",
      fuel: "Hybrid",
      mileage: "11.0 km/l",
    },
  },
  {
    id: "c4",
    name: "G-Wagon AMG",
    brand: "Mercedes-Benz",
    category: "SUV",
    year: 2020,
    seats: 5,
    topSpeed: 220,
    zeroTo100: 4.5,
    power: 577,
    pricePerDay: 120000,
    deposit: 300000,
    rating: 4.6,
    hot: true,
    image: "⬛",
    gradient:
      "from-neutral-100/10 via-neutral-700/15 to-neutral-900/35",
    tags: ["AMG", "Brutal", "Icon", "VIP"],
    desc:
      "A bold icon. AMG power, luxury interior, and unstoppable road presence.",
    specs: {
      transmission: "Auto",
      drivetrain: "AWD",
      fuel: "Petrol",
      mileage: "7.2 km/l",
    },
  },
  {
    id: "c5",
    name: "Model S Plaid",
    brand: "Tesla",
    category: "Electric",
    year: 2023,
    seats: 5,
    topSpeed: 322,
    zeroTo100: 2.1,
    power: 1020,
    pricePerDay: 135000,
    deposit: 350000,
    rating: 4.9,
    featured: true,
    image: "🔵",
    gradient:
      "from-sky-500/15 via-blue-500/10 to-indigo-900/25",
    tags: ["EV", "Insane", "Silent", "Tech"],
    desc:
      "Supercar acceleration with luxury comfort. Silent power, instant torque, futuristic feel.",
    specs: {
      transmission: "Auto",
      drivetrain: "AWD",
      fuel: "Electric",
      mileage: "520 km range",
    },
  },
  {
    id: "c6",
    name: "S-Class Maybach",
    brand: "Mercedes-Benz",
    category: "Luxury",
    year: 2022,
    seats: 4,
    topSpeed: 250,
    zeroTo100: 4.8,
    power: 496,
    pricePerDay: 165000,
    deposit: 450000,
    rating: 4.95,
    featured: true,
    image: "🟡",
    gradient:
      "from-amber-500/15 via-yellow-400/10 to-slate-900/30",
    tags: ["Executive", "VIP", "Luxury", "Silk Ride"],
    desc:
      "Pure executive luxury. The most premium ride for weddings, events, and VIP travel.",
    specs: {
      transmission: "Auto",
      drivetrain: "RWD",
      fuel: "Petrol",
      mileage: "8.4 km/l",
    },
  },
  {
    id: "c7",
    name: "BMW M4 Competition",
    brand: "BMW",
    category: "Sports",
    year: 2021,
    seats: 4,
    topSpeed: 290,
    zeroTo100: 3.5,
    power: 503,
    pricePerDay: 110000,
    deposit: 300000,
    rating: 4.7,
    image: "🟥",
    gradient:
      "from-rose-500/15 via-red-500/10 to-slate-900/30",
    tags: ["M", "Aggressive", "Fast", "Daily"],
    desc:
      "A street beast with track DNA. Sharp, loud, and absolutely addictive.",
    specs: {
      transmission: "Auto",
      drivetrain: "RWD",
      fuel: "Petrol",
      mileage: "9.0 km/l",
    },
  },
  {
    id: "c8",
    name: "Audi RS7",
    brand: "Audi",
    category: "Luxury",
    year: 2022,
    seats: 5,
    topSpeed: 305,
    zeroTo100: 3.6,
    power: 591,
    pricePerDay: 125000,
    deposit: 320000,
    rating: 4.8,
    image: "🟧",
    gradient:
      "from-orange-500/15 via-amber-500/10 to-slate-900/30",
    tags: ["Quattro", "Stealth", "Luxury", "Power"],
    desc:
      "Luxury meets brutality. A stealth executive missile with quattro grip.",
    specs: {
      transmission: "Auto",
      drivetrain: "AWD",
      fuel: "Hybrid",
      mileage: "10.0 km/l",
    },
  },
];

const REVIEWS = [
  {
    name: "Hassan R.",
    city: "Lahore",
    stars: 5,
    title: "Pure cinematic experience",
    text:
      "Huracán rent kiya. Pickup delivery smooth, car spotless, aur service 10/10. Real premium feel.",
  },
  {
    name: "Ayesha K.",
    city: "Islamabad",
    stars: 5,
    title: "Luxury without stress",
    text:
      "S-Class Maybach for event. Driver polite, timing perfect, interior next level. Highly recommended.",
  },
  {
    name: "Usman A.",
    city: "Karachi",
    stars: 5,
    title: "Best car rental UI I’ve seen",
    text:
      "Website ka experience bohat premium laga. Booking simple, details clear, aur response fast.",
  },
  {
    name: "Sara M.",
    city: "Multan",
    stars: 4,
    title: "Amazing cars, smooth process",
    text:
      "Range Rover liya family trip ke liye. Comfort next level. Bas deposit thora heavy tha (expected).",
  },
];

const FAQS = [
  {
    q: "Kya booking ke liye CNIC required hai?",
    a: "Haan. Verification ke liye CNIC + driving license required hota hai. Wedding/event bookings par different policy ho sakti hai.",
  },
  {
    q: "Deposit refund kab hota hai?",
    a: "Car return inspection ke baad 24–72 hours me deposit refund process hota hai. Damages/violations ki surat me deductions ho sakti hain.",
  },
  {
    q: "Chauffeur option available hai?",
    a: "Yes. Chauffeur add-on premium customers ke liye available hai, specially VIP + event bookings.",
  },
  {
    q: "Delivery kaise hoti hai?",
    a: "Major cities me doorstep delivery available hai. Charges distance par depend karte hain.",
  },
  {
    q: "Insurance included hai?",
    a: "Basic coverage included hoti hai. Full coverage add-on se milti hai.",
  },
];

const CITY_OPTIONS = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan"];

/* ----------------------------- UI Bits ----------------------------- */

function MiniIcon({ name }: { name: "arrow" | "bolt" | "shield" | "spark" | "user" | "car" | "star" | "mail" | "phone" | "pin" | "lock" }) {
  // simple inline icons (no packages)
  const cls = "inline-block align-[-2px]";
  if (name === "arrow")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M5 12h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (name === "bolt")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M13 2L3 14h8l-1 8 11-14h-8l0-6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  if (name === "shield")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 2l8 4v6c0 5-3.5 9.5-8 10-4.5-.5-8-5-8-10V6l8-4z" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  if (name === "spark")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 2l1.5 6.5L20 10l-6.5 1.5L12 18l-1.5-6.5L4 10l6.5-1.5L12 2z" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  if (name === "user")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M20 21a8 8 0 10-16 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 12a5 5 0 100-10 5 5 0 000 10z" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  if (name === "car")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M3 16l2-6a3 3 0 013-2h8a3 3 0 013 2l2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 16h14v4H5v-4z" stroke="currentColor" strokeWidth="2" />
        <path d="M7.5 20a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM16.5 20a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" fill="currentColor" />
      </svg>
    );
  if (name === "star")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 2l3 7 7 1-5 5 1.5 7L12 18l-6.5 4L7 15 2 10l7-1 3-7z" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  if (name === "mail")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M4 6h16v12H4V6z" stroke="currentColor" strokeWidth="2" />
        <path d="M4 7l8 6 8-6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  if (name === "phone")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M22 16.9v3a2 2 0 01-2.2 2A19 19 0 013 5.2 2 2 0 015 3h3a2 2 0 012 1.7c.1.9.3 1.7.6 2.5a2 2 0 01-.5 2.1L9.5 10.5a16 16 0 007 7l1.2-1.2a2 2 0 012.1-.5c.8.3 1.6.5 2.5.6A2 2 0 0122 16.9z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  if (name === "pin")
    return (
      <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 21s7-4.4 7-11a7 7 0 10-14 0c0 6.6 7 11 7 11z" stroke="currentColor" strokeWidth="2" />
        <path d="M12 11a2 2 0 100-4 2 2 0 000 4z" fill="currentColor" />
      </svg>
    );
  // lock
  return (
    <svg className={cls} width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M7 11V8a5 5 0 0110 0v3" stroke="currentColor" strokeWidth="2" />
      <path d="M6 11h12v10H6V11z" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function Button({
  children,
  variant = "primary",
  className,
  onClick,
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  variant?: "primary" | "soft" | "ghost" | "danger";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 disabled:opacity-50 disabled:cursor-not-allowed";
  const styles: Record<string, string> = {
    primary:
      "bg-white text-black hover:bg-white/90 shadow-[0_10px_30px_rgba(255,255,255,0.12)]",
    soft:
      "bg-white/10 text-white hover:bg-white/14 border border-white/10",
    ghost:
      "bg-transparent text-white hover:bg-white/8 border border-white/10",
    danger:
      "bg-red-500/20 text-red-100 hover:bg-red-500/25 border border-red-500/25",
  };
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(base, styles[variant], className)}
    >
      {children}
    </button>
  );
}

function Badge({
  children,
  tone = "muted",
}: {
  children: React.ReactNode;
  tone?: "muted" | "vip" | "hot";
}) {
  const cls =
    tone === "vip"
      ? "bg-white/12 text-white border-white/10"
      : tone === "hot"
      ? "bg-rose-500/20 text-rose-100 border-rose-500/25"
      : "bg-white/8 text-white/80 border-white/10";
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold", cls)}>
      {children}
    </span>
  );
}

function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-white/10 bg-white/[0.04] shadow-[0_20px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl",
        className
      )}
    >
      {children}
    </div>
  );
}

function Divider() {
  return <div className="my-6 h-px w-full bg-white/10" />;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-end justify-between gap-3">
        <p className="text-sm font-semibold text-white">{label}</p>
        {hint ? <p className="text-xs text-white/50">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  type = "text",
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "tel" | "date" | "password";
  disabled?: boolean;
}) {
  return (
    <input
      disabled={disabled}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-white/20 focus:bg-white/7"
    />
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-white/20 focus:bg-white/7"
    >
      {options.map((o) => (
        <option key={o} value={o} className="bg-neutral-950">
          {o}
        </option>
      ))}
    </select>
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={5}
      className="w-full resize-none rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-white/20 focus:bg-white/7"
    />
  );
}

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const total = 5;
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: total }).map((_, i) => {
        const active = i < full || (i === full && half);
        return (
          <span
            key={i}
            className={cn(
              "text-sm",
              active ? "text-white" : "text-white/25"
            )}
          >
            ★
          </span>
        );
      })}
      <span className="ml-2 text-xs font-semibold text-white/60">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

function SectionHeader({
  kicker,
  title,
  desc,
  right,
}: {
  kicker: string;
  title: string;
  desc: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="text-xs font-black tracking-[0.35em] text-white/50">
          {kicker}
        </p>
        <h2 className="mt-3 text-2xl font-black text-white md:text-4xl">
          {title}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">
          {desc}
        </p>
      </div>
      {right ? <div className="flex items-center gap-2">{right}</div> : null}
    </div>
  );
}

function PageWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-10 md:px-6">
      {children}
    </div>
  );
}

/* ----------------------------- Main Component ----------------------------- */

export default function Page() {
  const [view, setView] = useState<View>("home");

  const [selectedCarId, setSelectedCarId] = useState<string>(CARS[0].id);

  // Search / filter
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CarCategory | "All">("All");
  const [priceCap, setPriceCap] = useState(200000);
  const [sort, setSort] = useState<"featured" | "priceLow" | "priceHigh" | "rating">("featured");

  // Saved / bookings
  const [saved, setSaved] = useState<string[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Auth
  const [authed, setAuthed] = useState(false);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastTone, setToastTone] = useState<ToastTone>("ok");

  // Booking draft
  const [bStart, setBStart] = useState(safeDatePlus(1));
  const [bEnd, setBEnd] = useState(safeDatePlus(3));
  const [bName, setBName] = useState("");
  const [bPhone, setBPhone] = useState("");
  const [bEmail, setBEmail] = useState("");
  const [bCity, setBCity] = useState(CITY_OPTIONS[0]);
  const [bNote, setBNote] = useState("");
  const [addonChauffeur, setAddonChauffeur] = useState(false);
  const [addonInsurance, setAddonInsurance] = useState(true);
  const [addonDelivery, setAddonDelivery] = useState(false);

  // Login
  const [loginEmail, setLoginEmail] = useState("admin@luxedrive.pk");
  const [loginPass, setLoginPass] = useState("admin123");

  const topRef = useRef<HTMLDivElement | null>(null);

  function scrollTopSmooth() {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toast(msg: string, tone: ToastTone = "ok") {
    setToastMsg(msg);
    setToastTone(tone);
    window.clearTimeout((toast as any)._t);
    (toast as any)._t = window.setTimeout(() => setToastMsg(null), 2400);
  }

  function goto(v: View) {
    setView(v);
    scrollTopSmooth();
  }

  function openCar(id: string) {
    setSelectedCarId(id);
    goto("car");
  }

  const selectedCar = useMemo(() => CARS.find((c) => c.id === selectedCarId)!, [selectedCarId]);

  const filteredCars = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = [...CARS];

    if (category !== "All") list = list.filter((c) => c.category === category);
    list = list.filter((c) => c.pricePerDay <= priceCap);

    if (q) {
      list = list.filter((c) => {
        const hay = `${c.name} ${c.brand} ${c.category} ${c.tags.join(" ")}`.toLowerCase();
        return hay.includes(q);
      });
    }

    if (sort === "featured") {
      list.sort((a, b) => {
        const af = (a.featured ? 2 : 0) + (a.hot ? 1 : 0);
        const bf = (b.featured ? 2 : 0) + (b.hot ? 1 : 0);
        if (bf !== af) return bf - af;
        return b.rating - a.rating;
      });
    } else if (sort === "priceLow") list.sort((a, b) => a.pricePerDay - b.pricePerDay);
    else if (sort === "priceHigh") list.sort((a, b) => b.pricePerDay - a.pricePerDay);
    else list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [query, category, priceCap, sort]);

  const pricingTiers = useMemo(() => {
    return [
      {
        name: "Essential",
        price: 0,
        desc: "For personal rentals & city rides",
        points: ["Standard support", "Basic insurance", "Pickup from hub", "Verified cars"],
        best: false,
      },
      {
        name: "Premium",
        price: 19999,
        desc: "Most popular for events & weddings",
        points: ["Priority support", "Delivery in city", "Full coverage option", "VIP hotline"],
        best: true,
      },
      {
        name: "Elite",
        price: 49999,
        desc: "Executive travel & premium clients",
        points: ["Chauffeur included", "Airport protocol", "Dedicated concierge", "Best cars access"],
        best: false,
      },
    ];
  }, []);

  const dashboardStats = useMemo(() => {
    const totalBookings = bookings.length;
    const revenue = bookings
      .filter((b) => b.status !== "Cancelled")
      .reduce((sum, b) => sum + b.total, 0);

    const pending = bookings.filter((b) => b.status === "Pending").length;
    const confirmed = bookings.filter((b) => b.status === "Confirmed").length;

    const savedCount = saved.length;
    const featuredCount = CARS.filter((c) => c.featured).length;

    return { totalBookings, revenue, pending, confirmed, savedCount, featuredCount };
  }, [bookings, saved]);

  // LocalStorage
  useEffect(() => {
    try {
      const s = localStorage.getItem("luxedrive_saved");
      const b = localStorage.getItem("luxedrive_bookings");
      const a = localStorage.getItem("luxedrive_authed");

      if (s) setSaved(JSON.parse(s));
      if (b) setBookings(JSON.parse(b));
      if (a) setAuthed(a === "1");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("luxedrive_saved", JSON.stringify(saved));
    } catch {}
  }, [saved]);

  useEffect(() => {
    try {
      localStorage.setItem("luxedrive_bookings", JSON.stringify(bookings));
    } catch {}
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem("luxedrive_authed", authed ? "1" : "0");
    } catch {}
  }, [authed]);

  // Keyboard: ESC goes home
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") goto("home");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleSaved(id: string) {
    setSaved((prev) => {
      const has = prev.includes(id);
      if (has) {
        toast("Removed from saved", "warn");
        return prev.filter((x) => x !== id);
      }
      toast("Saved to your shortlist", "ok");
      return [id, ...prev];
    });
  }

  function resetBookingDraft() {
    setBStart(safeDatePlus(1));
    setBEnd(safeDatePlus(3));
    setBName("");
    setBPhone("");
    setBEmail("");
    setBCity(CITY_OPTIONS[0]);
    setBNote("");
    setAddonChauffeur(false);
    setAddonInsurance(true);
    setAddonDelivery(false);
  }

  function goBookingForCar(id: string) {
    setSelectedCarId(id);
    goto("booking");
  }

  function calcBooking() {
    const days = clamp(daysBetweenInclusive(bStart, bEnd), 1, 30);
    const base = selectedCar.pricePerDay * days;

    const addChauffeur = addonChauffeur ? 12000 * days : 0;
    const addInsurance = addonInsurance ? Math.round(base * 0.08) : 0;
    const addDelivery = addonDelivery ? 8500 : 0;

    const addOns = addChauffeur + addInsurance + addDelivery;
    const total = base + addOns + selectedCar.deposit;

    return {
      days,
      base,
      addOns,
      total,
      addOnCost: addOns,
      breakdown: { addChauffeur, addInsurance, addDelivery },
    };
  }

  function submitBooking() {
    // validation
    if (!bName.trim()) return toast("Name required", "bad");
    if (!bPhone.trim() || bPhone.trim().length < 9) return toast("Phone required", "bad");
    if (!isValidEmail(bEmail)) return toast("Valid email required", "bad");

    const start = new Date(bStart);
    const end = new Date(bEnd);
    if (end.getTime() < start.getTime()) return toast("End date must be after start date", "bad");

    const calc = calcBooking();
    const booking: Booking = {
      id: uid("bk"),
      carId: selectedCar.id,
      carName: `${selectedCar.brand} ${selectedCar.name}`,
      startDate: bStart,
      endDate: bEnd,
      days: calc.days,
      basePrice: calc.base,
      addOns: {
        chauffeur: addonChauffeur,
        insurance: addonInsurance,
        delivery: addonDelivery,
      },
      addOnCost: calc.addOnCost,
      total: calc.total,
      customer: {
        name: bName.trim(),
        phone: bPhone.trim(),
        email: bEmail.trim(),
        city: bCity,
      },
      createdAt: Date.now(),
      status: "Pending",
    };

    setBookings((prev) => [booking, ...prev]);
    toast("Booking created (Pending)", "ok");
    resetBookingDraft();
    goto("dashboard");
  }

  function login() {
    const e = loginEmail.trim().toLowerCase();
    const p = loginPass.trim();

    // fake credentials
    if (e === "admin@luxedrive.pk" && p === "admin123") {
      setAuthed(true);
      toast("Welcome admin", "ok");
      goto("dashboard");
      return;
    }

    if (e === "user@luxedrive.pk" && p === "user123") {
      setAuthed(true);
      toast("Welcome user", "ok");
      goto("home");
      return;
    }

    toast("Invalid credentials", "bad");
  }

  function logout() {
    setAuthed(false);
    toast("Logged out", "warn");
    goto("home");
  }

  function updateBookingStatus(id: string, status: Booking["status"]) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    toast(`Booking marked: ${status}`, status === "Cancelled" ? "bad" : "ok");
  }

  /* ----------------------------- Layout ----------------------------- */

  const bg = (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-[#05060a]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(255,255,255,0.08),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(168,85,247,0.14),transparent_45%),radial-gradient(circle_at_30%_85%,rgba(59,130,246,0.12),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(16,185,129,0.10),transparent_45%)]" />
      <div className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.10),transparent_50%)]" />
    </div>
  );

  const navLinks: Array<{ label: string; v: View }> = [
    { label: "Home", v: "home" },
    { label: "Cars", v: "cars" },
    { label: "Pricing", v: "pricing" },
    { label: "Reviews", v: "reviews" },
    { label: "FAQ", v: "faq" },
    { label: "About", v: "about" },
    { label: "Contact", v: "contact" },
    { label: "Dashboard", v: "dashboard" },
  ];

  function TopNav() {
    const active = (v: View) =>
      view === v ? "bg-white/10 border-white/15" : "bg-transparent border-white/10 hover:bg-white/6";

    return (
      <div className="sticky top-0 z-50 border-b border-white/10 bg-black/35 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
          <button
            onClick={() => goto("home")}
            className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-left transition hover:bg-white/8"
          >
            <div className="grid h-9 w-9 place-items-center rounded-2xl bg-white/10 text-white">
              <span className="text-lg">◆</span>
            </div>
            <div>
              <p className="text-sm font-black tracking-wide text-white">{BRAND.name}</p>
              <p className="text-[11px] text-white/50">{BRAND.tagline}</p>
            </div>
          </button>

          <div className="hidden items-center gap-2 lg:flex">
            {navLinks.map((l) => (
              <button
                key={l.v}
                onClick={() => goto(l.v)}
                className={cn(
                  "rounded-2xl border px-3 py-2 text-xs font-semibold text-white/85 transition",
                  active(l.v)
                )}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="soft"
              onClick={() => {
                if (!authed) goto("login");
                else goto("dashboard");
              }}
              className="hidden md:inline-flex"
            >
              <MiniIcon name="user" />
              {authed ? "Account" : "Login"}
            </Button>

            <Button variant="primary" onClick={() => goto("cars")}>
              Browse Fleet <MiniIcon name="arrow" />
            </Button>
          </div>
        </div>

        {/* Mobile mini-nav */}
        <div className="mx-auto max-w-6xl px-4 pb-3 md:px-6 lg:hidden">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {navLinks.map((l) => (
              <button
                key={l.v}
                onClick={() => goto(l.v)}
                className={cn(
                  "shrink-0 rounded-2xl border px-3 py-2 text-xs font-semibold text-white/85 transition",
                  view === l.v ? "bg-white/10 border-white/15" : "bg-transparent border-white/10 hover:bg-white/6"
                )}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function Footer() {
    return (
      <div className="border-t border-white/10 bg-black/20">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3 md:px-6">
          <div>
            <p className="text-sm font-black tracking-wide text-white">{BRAND.name}</p>
            <p className="mt-2 text-sm text-white/60">
              Premium car rentals designed like a cinematic brand.
              <br />
              Clean UI • Fast booking • Luxury service
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone="vip">
                <MiniIcon name="shield" /> Verified Fleet
              </Badge>
              <Badge>
                <MiniIcon name="spark" /> Concierge
              </Badge>
              <Badge tone="hot">
                <MiniIcon name="bolt" /> Fast Delivery
              </Badge>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">Quick Links</p>
            <div className="mt-3 grid gap-2 text-sm">
              {[
                ["Browse Cars", "cars"],
                ["Pricing", "pricing"],
                ["Reviews", "reviews"],
                ["FAQ", "faq"],
                ["Dashboard", "dashboard"],
              ].map(([label, v]) => (
                <button
                  key={v}
                  onClick={() => goto(v as View)}
                  className="text-left text-white/60 transition hover:text-white"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-white">Support</p>
            <div className="mt-3 grid gap-2 text-sm text-white/60">
              <p className="flex items-center gap-2">
                <MiniIcon name="mail" /> support@{BRAND.domain}
              </p>
              <p className="flex items-center gap-2">
                <MiniIcon name="phone" /> +92 300 0000000
              </p>
              <p className="flex items-center gap-2">
                <MiniIcon name="pin" /> Pakistan • Major Cities
              </p>
            </div>

            <div className="mt-5 flex gap-2">
              <Button variant="soft" onClick={() => goto("contact")}>
                Contact <MiniIcon name="arrow" />
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  toast("Copied (fake)", "ok");
                }}
              >
                WhatsApp <MiniIcon name="arrow" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-10 md:px-6">
          <div className="flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 md:flex-row md:items-center md:justify-between">
            <p>
              © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
            </p>
            <p>
              Built with Next.js + Tailwind + TypeScript • No database • Single file
            </p>
          </div>
        </div>
      </div>
    );
  }

  function Toast() {
    if (!toastMsg) return null;
    const tone =
      toastTone === "ok"
        ? "border-white/12 bg-white/8"
        : toastTone === "warn"
        ? "border-amber-500/25 bg-amber-500/10"
        : "border-red-500/25 bg-red-500/10";
    return (
      <div className="fixed bottom-5 left-1/2 z-[999] w-[92%] max-w-md -translate-x-1/2">
        <div className={cn("rounded-3xl border px-4 py-3 text-sm text-white shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-xl", tone)}>
          {toastMsg}
        </div>
      </div>
    );
  }

  /* ----------------------------- Views ----------------------------- */

  function ViewHome() {
    const featured = CARS.filter((c) => c.featured).slice(0, 4);
    const hot = CARS.filter((c) => c.hot).slice(0, 3);

    return (
      <PageWrap>
        {/* HERO */}
        <div className="relative overflow-hidden rounded-[34px] border border-white/10 bg-white/[0.03] p-7 shadow-[0_40px_140px_rgba(0,0,0,0.55)] md:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_45%),radial-gradient(circle_at_75%_25%,rgba(168,85,247,0.22),transparent_50%),radial-gradient(circle_at_30%_85%,rgba(59,130,246,0.18),transparent_50%)]" />
          <div className="absolute inset-0 opacity-[0.25] [background-image:linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:72px_72px]" />

          <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <Badge tone="vip">
                <MiniIcon name="spark" /> CINEMATIC PREMIUM EXPERIENCE
              </Badge>

              <h1 className="mt-5 text-3xl font-black leading-tight text-white md:text-5xl">
                Rent a car that feels like a movie scene.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/60 md:text-base">
                {BRAND.name} is a premium rental marketplace with verified cars, fast delivery, and a clean booking flow.
                No messy UI. No confusion. Just luxury.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button variant="primary" onClick={() => goto("cars")} className="w-full sm:w-auto">
                  Explore Fleet <MiniIcon name="arrow" />
                </Button>
                <Button variant="soft" onClick={() => goto("pricing")} className="w-full sm:w-auto">
                  See Pricing <MiniIcon name="arrow" />
                </Button>
                <Button variant="ghost" onClick={() => goto("dashboard")} className="w-full sm:w-auto">
                  Dashboard <MiniIcon name="arrow" />
                </Button>
              </div>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  { k: "Verified Cars", v: "100%" },
                  { k: "Fast Delivery", v: "45–120m" },
                  { k: "Avg Rating", v: "4.8/5" },
                ].map((x) => (
                  <div key={x.k} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs font-semibold text-white/55">{x.k}</p>
                    <p className="mt-2 text-xl font-black text-white">{x.v}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right "cinematic car" panel */}
            <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-white/5 p-6">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_20%,rgba(255,255,255,0.12),transparent_50%),radial-gradient(circle_at_75%_80%,rgba(16,185,129,0.12),transparent_50%)]" />

              <div className="relative">
                <p className="text-xs font-black tracking-[0.35em] text-white/50">
                  TODAY’S FEATURED
                </p>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-black text-white">{CARS[0].brand}</p>
                    <p className="text-2xl font-black text-white">{CARS[0].name}</p>
                    <p className="mt-2 text-sm text-white/60">{CARS[0].desc}</p>
                  </div>

                  <div className="grid h-16 w-16 place-items-center rounded-3xl border border-white/10 bg-white/6 text-3xl">
                    {CARS[0].image}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  {[
                    ["0–100", `${CARS[0].zeroTo100}s`],
                    ["Power", `${CARS[0].power}hp`],
                    ["Top", `${CARS[0].topSpeed}km/h`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-3xl border border-white/10 bg-white/4 p-3">
                      <p className="text-[11px] font-semibold text-white/50">{k}</p>
                      <p className="mt-1 text-sm font-black text-white">{v}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-white/55">From</p>
                    <p className="text-xl font-black text-white">{formatPKR(CARS[0].pricePerDay)}/day</p>
                  </div>
                  <Button variant="primary" onClick={() => openCar(CARS[0].id)}>
                    View Details <MiniIcon name="arrow" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hot Picks */}
        <div className="mt-10">
          <SectionHeader
            kicker="HOT PICKS"
            title="Most wanted rides this week"
            desc="Limited availability. Book early for events, weddings, and VIP travel."
            right={
              <Button variant="soft" onClick={() => goto("cars")}>
                View All <MiniIcon name="arrow" />
              </Button>
            }
          />

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {hot.map((c) => (
              <CarCard key={c.id} car={c} compact />
            ))}
          </div>
        </div>

        {/* Featured */}
        <div className="mt-10">
          <SectionHeader
            kicker="FEATURED FLEET"
            title="Luxury curated for cinematic moments"
            desc="Each car is verified, detailed, and prepared like a premium product."
          />

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {featured.map((c) => (
              <CarCard key={c.id} car={c} />
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-10">
          <Card className="overflow-hidden p-7 md:p-9">
            <div className="relative">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.10),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(168,85,247,0.14),transparent_55%)]" />
              <div className="relative grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-center">
                <div>
                  <p className="text-xs font-black tracking-[0.35em] text-white/50">CONCIERGE</p>
                  <h3 className="mt-3 text-2xl font-black text-white md:text-3xl">
                    Want a VIP booking with zero stress?
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">
                    We handle delivery, timing, and premium support. You just show up and look legendary.
                  </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row md:justify-end">
                  <Button variant="primary" onClick={() => goto("contact")}>
                    Talk to Concierge <MiniIcon name="arrow" />
                  </Button>
                  <Button variant="soft" onClick={() => goto("pricing")}>
                    View Packages <MiniIcon name="arrow" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function CarCard({ car, compact }: { car: Car; compact?: boolean }) {
    const isSaved = saved.includes(car.id);

    return (
      <Card className="overflow-hidden">
        <div className={cn("relative p-6", compact ? "min-h-[240px]" : "min-h-[300px]")}>
          <div className={cn("absolute inset-0 bg-gradient-to-br", car.gradient)} />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.12),transparent_55%)]" />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {car.featured ? (
                  <Badge tone="vip">
                    <MiniIcon name="spark" /> Featured
                  </Badge>
                ) : null}
                {car.hot ? (
                  <Badge tone="hot">
                    <MiniIcon name="bolt" /> Hot
                  </Badge>
                ) : null}
                <Badge>{car.category}</Badge>
              </div>

              <p className="mt-4 text-sm font-semibold text-white/65">{car.brand}</p>
              <p className="mt-1 text-2xl font-black text-white">{car.name}</p>

              <div className="mt-3">
                <Stars rating={car.rating} />
              </div>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/60">
                {car.desc}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {car.tags.slice(0, compact ? 3 : 4).map((t) => (
                  <Badge key={t}>{t}</Badge>
                ))}
              </div>
            </div>

            <div className="grid h-16 w-16 place-items-center rounded-3xl border border-white/10 bg-white/8 text-3xl">
              {car.image}
            </div>
          </div>

          <div className="relative mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-white/55">From</p>
              <p className="text-xl font-black text-white">{formatPKR(car.pricePerDay)}/day</p>
              <p className="mt-1 text-xs text-white/45">Deposit: {formatPKR(car.deposit)}</p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="soft" onClick={() => toggleSaved(car.id)}>
                {isSaved ? "Saved ✓" : "Save"} <MiniIcon name="star" />
              </Button>
              <Button variant="primary" onClick={() => openCar(car.id)}>
                Details <MiniIcon name="arrow" />
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  function ViewCars() {
    return (
      <PageWrap>
        <SectionHeader
          kicker="FLEET"
          title="Browse our premium collection"
          desc="Search, filter, and sort like a real product marketplace. Designed for speed and clarity."
          right={
            <Button variant="soft" onClick={() => goto("pricing")}>
              Packages <MiniIcon name="arrow" />
            </Button>
          }
        />

        {/* Controls */}
        <div className="mt-7 grid gap-3 md:grid-cols-4">
          <Field label="Search">
            <Input value={query} onChange={setQuery} placeholder="Search: Porsche, SUV, Electric, VIP..." />
          </Field>

          <Field label="Category">
            <Select
              value={category}
              onChange={(v) => setCategory(v as any)}
              options={["All", "Supercar", "Luxury", "SUV", "Electric", "Sports"]}
            />
          </Field>

          <Field label="Sort">
            <Select
              value={sort}
              onChange={(v) => setSort(v as any)}
              options={[
                "featured",
                "rating",
                "priceLow",
                "priceHigh",
              ]}
            />
          </Field>

          <Field label="Price cap" hint={`${formatPKR(priceCap)}/day`}>
            <input
              type="range"
              min={60000}
              max={200000}
              value={priceCap}
              onChange={(e) => setPriceCap(Number(e.target.value))}
              className="w-full accent-white"
            />
          </Field>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-white/55">
            Showing <span className="font-bold text-white">{filteredCars.length}</span> cars
          </p>

          <div className="flex flex-wrap gap-2">
            <Badge>
              <MiniIcon name="shield" /> Verified
            </Badge>
            <Badge>
              <MiniIcon name="spark" /> Concierge
            </Badge>
            <Badge tone="hot">
              <MiniIcon name="bolt" /> Hot Picks
            </Badge>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredCars.map((c) => (
            <CarCard key={c.id} car={c} />
          ))}
        </div>

        <div className="mt-10">
          <Card className="p-7">
            <p className="text-lg font-black text-white">Saved Cars</p>
            <p className="mt-2 text-sm text-white/60">
              Your shortlist is stored in localStorage (no database).
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {saved.length === 0 ? (
                <p className="text-sm text-white/50">No saved cars yet.</p>
              ) : (
                saved.map((id) => {
                  const c = CARS.find((x) => x.id === id);
                  if (!c) return null;
                  return (
                    <button
                      key={id}
                      onClick={() => openCar(id)}
                      className="rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-white/9"
                    >
                      {c.brand} {c.name}
                    </button>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function ViewCarDetails() {
    const c = selectedCar;
    const isSaved = saved.includes(c.id);

    return (
      <PageWrap>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black tracking-[0.35em] text-white/50">CAR DETAILS</p>
            <h2 className="mt-3 text-3xl font-black text-white md:text-5xl">
              {c.brand} {c.name}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">
              A premium listing page — specs, pricing, and booking. All inside a single file.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => goto("cars")}>
              Back <MiniIcon name="arrow" />
            </Button>
            <Button variant="soft" onClick={() => toggleSaved(c.id)}>
              {isSaved ? "Saved ✓" : "Save"} <MiniIcon name="star" />
            </Button>
            <Button variant="primary" onClick={() => goBookingForCar(c.id)}>
              Book Now <MiniIcon name="arrow" />
            </Button>
          </div>
        </div>

        <div className="mt-7 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card className="overflow-hidden">
            <div className="relative p-7 md:p-9">
              <div className={cn("absolute inset-0 bg-gradient-to-br", c.gradient)} />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(255,255,255,0.14),transparent_55%)]" />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  {c.featured ? (
                    <Badge tone="vip">
                      <MiniIcon name="spark" /> Featured
                    </Badge>
                  ) : null}
                  {c.hot ? (
                    <Badge tone="hot">
                      <MiniIcon name="bolt" /> Hot
                    </Badge>
                  ) : null}
                  <Badge>{c.category}</Badge>
                  <Badge>{c.year}</Badge>
                </div>

                <div className="mt-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white/65">Rating</p>
                    <div className="mt-2">
                      <Stars rating={c.rating} />
                    </div>
                  </div>
                  <div className="grid h-16 w-16 place-items-center rounded-3xl border border-white/10 bg-white/8 text-3xl">
                    {c.image}
                  </div>
                </div>

                <div className="mt-7 grid gap-3 md:grid-cols-4">
                  {[
                    ["0–100", `${c.zeroTo100}s`],
                    ["Top Speed", `${c.topSpeed} km/h`],
                    ["Power", `${c.power} hp`],
                    ["Seats", `${c.seats}`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                      <p className="text-xs font-semibold text-white/50">{k}</p>
                      <p className="mt-2 text-lg font-black text-white">{v}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-7 rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm font-semibold text-white">Overview</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{c.desc}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {c.tags.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-7">
            <p className="text-sm font-black tracking-[0.35em] text-white/50">PRICING</p>
            <p className="mt-3 text-2xl font-black text-white">{formatPKR(c.pricePerDay)}/day</p>
            <p className="mt-2 text-sm text-white/55">Deposit: {formatPKR(c.deposit)}</p>

            <Divider />

            <div className="grid gap-3">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/50">Transmission</p>
                <p className="mt-2 text-sm font-black text-white">{c.specs.transmission}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/50">Drivetrain</p>
                <p className="mt-2 text-sm font-black text-white">{c.specs.drivetrain}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/50">Fuel</p>
                <p className="mt-2 text-sm font-black text-white">{c.specs.fuel}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/50">Mileage</p>
                <p className="mt-2 text-sm font-black text-white">{c.specs.mileage}</p>
              </div>
            </div>

            <Divider />

            <div className="grid gap-2">
              <Button variant="primary" onClick={() => goBookingForCar(c.id)} className="w-full">
                Book Now <MiniIcon name="arrow" />
              </Button>
              <Button variant="soft" onClick={() => goto("cars")} className="w-full">
                Explore More Cars <MiniIcon name="arrow" />
              </Button>
            </div>

            <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-semibold text-white">Included</p>
              <div className="mt-3 grid gap-2 text-sm text-white/60">
                <p className="flex items-center gap-2">
                  <MiniIcon name="shield" /> Verified inspection + detailing
                </p>
                <p className="flex items-center gap-2">
                  <MiniIcon name="spark" /> Concierge support
                </p>
                <p className="flex items-center gap-2">
                  <MiniIcon name="bolt" /> Fast delivery in major cities
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Similar */}
        <div className="mt-10">
          <SectionHeader
            kicker="MORE LIKE THIS"
            title="You might also like"
            desc="Similar category picks with premium ratings."
          />

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {CARS.filter((x) => x.category === c.category && x.id !== c.id)
              .slice(0, 3)
              .map((x) => (
                <CarCard key={x.id} car={x} compact />
              ))}
          </div>
        </div>
      </PageWrap>
    );
  }

  function ViewBooking() {
    const calc = calcBooking();

    return (
      <PageWrap>
        <SectionHeader
          kicker="BOOKING"
          title="Reserve your ride"
          desc="Clean booking flow with add-ons. This is UI-only — perfect for your portfolio."
          right={
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => goto("car")}>
                Back <MiniIcon name="arrow" />
              </Button>
              <Button variant="soft" onClick={() => goto("cars")}>
                Fleet <MiniIcon name="arrow" />
              </Button>
            </div>
          }
        />

        <div className="mt-7 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Card className="p-7 md:p-9">
            <p className="text-sm font-black tracking-[0.35em] text-white/50">YOUR CAR</p>

            <div className="mt-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white/65">{selectedCar.brand}</p>
                <p className="text-2xl font-black text-white">{selectedCar.name}</p>
                <p className="mt-2 text-sm text-white/60">{selectedCar.desc}</p>
                <div className="mt-3">
                  <Stars rating={selectedCar.rating} />
                </div>
              </div>

              <div className="grid h-16 w-16 place-items-center rounded-3xl border border-white/10 bg-white/8 text-3xl">
                {selectedCar.image}
              </div>
            </div>

            <Divider />

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Start date">
                <Input type="date" value={bStart} onChange={setBStart} />
              </Field>
              <Field label="End date">
                <Input type="date" value={bEnd} onChange={setBEnd} />
              </Field>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label="Full name">
                <Input value={bName} onChange={setBName} placeholder="Your name" />
              </Field>
              <Field label="Phone">
                <Input value={bPhone} onChange={setBPhone} placeholder="+92..." type="tel" />
              </Field>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label="Email">
                <Input value={bEmail} onChange={setBEmail} placeholder="you@email.com" type="email" />
              </Field>
              <Field label="City">
                <Select value={bCity} onChange={setBCity} options={CITY_OPTIONS} />
              </Field>
            </div>

            <div className="mt-5">
              <Field label="Extra note (optional)" hint="Event / timing / pickup details">
                <Textarea value={bNote} onChange={setBNote} placeholder="e.g. Wedding booking, delivery at 6pm..." />
              </Field>
            </div>

            <Divider />

            <p className="text-sm font-semibold text-white">Add-ons</p>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <ToggleCard
                title="Chauffeur"
                desc="Professional driver"
                price={`+ ${formatPKR(12000)}/day`}
                active={addonChauffeur}
                onToggle={() => setAddonChauffeur((p) => !p)}
              />
              <ToggleCard
                title="Full Insurance"
                desc="Extra coverage"
                price="+ 8% base"
                active={addonInsurance}
                onToggle={() => setAddonInsurance((p) => !p)}
              />
              <ToggleCard
                title="Delivery"
                desc="Doorstep delivery"
                price={`+ ${formatPKR(8500)}`}
                active={addonDelivery}
                onToggle={() => setAddonDelivery((p) => !p)}
              />
            </div>

            <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Button variant="soft" onClick={resetBookingDraft}>
                Reset <MiniIcon name="bolt" />
              </Button>

              <Button variant="primary" onClick={submitBooking}>
                Confirm Booking <MiniIcon name="arrow" />
              </Button>
            </div>
          </Card>

          <Card className="p-7 md:p-9">
            <p className="text-sm font-black tracking-[0.35em] text-white/50">SUMMARY</p>

            <div className="mt-5 grid gap-3">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/50">Days</p>
                <p className="mt-2 text-lg font-black text-white">{calc.days}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/50">Base</p>
                <p className="mt-2 text-lg font-black text-white">{formatPKR(calc.base)}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/50">Add-ons</p>
                <p className="mt-2 text-lg font-black text-white">{formatPKR(calc.addOns)}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs font-semibold text-white/50">Deposit</p>
                <p className="mt-2 text-lg font-black text-white">{formatPKR(selectedCar.deposit)}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/7 p-5">
                <p className="text-xs font-semibold text-white/50">Total</p>
                <p className="mt-2 text-2xl font-black text-white">{formatPKR(calc.total)}</p>
                <p className="mt-2 text-xs text-white/45">
                  * UI demo. No payments are processed.
                </p>
              </div>
            </div>

            <Divider />

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm font-semibold text-white">Breakdown</p>
              <div className="mt-3 grid gap-2 text-sm text-white/60">
                <p>• Chauffeur: {addonChauffeur ? "Yes" : "No"}</p>
                <p>• Full Insurance: {addonInsurance ? "Yes" : "No"}</p>
                <p>• Delivery: {addonDelivery ? "Yes" : "No"}</p>
              </div>
            </div>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function ToggleCard({
    title,
    desc,
    price,
    active,
    onToggle,
  }: {
    title: string;
    desc: string;
    price: string;
    active: boolean;
    onToggle: () => void;
  }) {
    return (
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "rounded-3xl border p-5 text-left transition active:scale-[0.99]",
          active
            ? "border-white/20 bg-white/10"
            : "border-white/10 bg-white/5 hover:bg-white/7"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-black text-white">{title}</p>
            <p className="mt-1 text-xs text-white/55">{desc}</p>
          </div>
          <div
            className={cn(
              "grid h-9 w-9 place-items-center rounded-2xl border text-sm font-black",
              active ? "border-white/20 bg-white/10 text-white" : "border-white/10 bg-white/6 text-white/70"
            )}
          >
            {active ? "✓" : "+"}
          </div>
        </div>
        <p className="mt-3 text-xs font-semibold text-white/60">{price}</p>
      </button>
    );
  }

  function ViewPricing() {
    return (
      <PageWrap>
        <SectionHeader
          kicker="PRICING"
          title="Packages designed for premium clients"
          desc="Choose a plan based on your usage. This is UI-only but feels like a real SaaS page."
        />

        <div className="mt-7 grid gap-4 lg:grid-cols-3">
          {pricingTiers.map((t) => (
            <Card key={t.name} className={cn("p-7", t.best ? "border-white/20 bg-white/[0.06]" : "")}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-black text-white">{t.name}</p>
                  <p className="mt-2 text-sm text-white/60">{t.desc}</p>
                </div>
                {t.best ? (
                  <Badge tone="vip">
                    <MiniIcon name="spark" /> Best
                  </Badge>
                ) : null}
              </div>

              <div className="mt-6">
                <p className="text-3xl font-black text-white">
                  {t.price === 0 ? "Free" : formatPKR(t.price)}
                  <span className="text-sm font-semibold text-white/50">
                    {t.price === 0 ? "" : "/month"}
                  </span>
                </p>
              </div>

              <Divider />

              <div className="grid gap-2 text-sm text-white/60">
                {t.points.map((p) => (
                  <p key={p} className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full border border-white/10 bg-white/6 text-xs text-white">
                      ✓
                    </span>
                    {p}
                  </p>
                ))}
              </div>

              <div className="mt-6">
                <Button
                  variant={t.best ? "primary" : "soft"}
                  onClick={() => {
                    toast(`${t.name} selected (demo)`, "ok");
                    goto("cars");
                  }}
                  className="w-full"
                >
                  Choose {t.name} <MiniIcon name="arrow" />
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-10">
          <Card className="p-7 md:p-9">
            <p className="text-xs font-black tracking-[0.35em] text-white/50">COMPARE</p>
            <h3 className="mt-3 text-2xl font-black text-white">What you get</h3>
            <p className="mt-3 text-sm text-white/60">
              Premium experience, no clutter. The UI is designed like a real brand website.
            </p>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {[
                { t: "Verified Fleet", d: "Every car inspected + detailed", i: "shield" as const },
                { t: "Concierge Support", d: "Fast response & premium handling", i: "spark" as const },
                { t: "Fast Delivery", d: "Doorstep delivery in major cities", i: "bolt" as const },
              ].map((x) => (
                <div key={x.t} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm font-black text-white">
                    <span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-2xl border border-white/10 bg-white/6">
                      <MiniIcon name={x.i} />
                    </span>
                    {x.t}
                  </p>
                  <p className="mt-2 text-sm text-white/60">{x.d}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function ViewReviews() {
    return (
      <PageWrap>
        <SectionHeader
          kicker="REVIEWS"
          title="Trusted by premium customers"
          desc="This section makes the project look real. Reviews add credibility and brand feeling."
          right={
            <Button variant="soft" onClick={() => goto("cars")}>
              Browse Fleet <MiniIcon name="arrow" />
            </Button>
          }
        />

        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {REVIEWS.map((r) => (
            <Card key={r.name} className="p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-black text-white">{r.title}</p>
                  <p className="mt-2 text-sm text-white/60">{r.text}</p>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-3xl border border-white/10 bg-white/6 text-lg font-black text-white">
                  {r.name.slice(0, 1)}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <div className="text-sm text-white/60">
                  <span className="font-semibold text-white">{r.name}</span> • {r.city}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-white">{Array.from({ length: r.stars }).map(() => "★").join("")}</span>
                  <span className="text-sm text-white/25">{Array.from({ length: 5 - r.stars }).map(() => "★").join("")}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-10">
          <Card className="p-7 md:p-9">
            <p className="text-xs font-black tracking-[0.35em] text-white/50">WHY IT WORKS</p>
            <h3 className="mt-3 text-2xl font-black text-white">A premium UI sells the service</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              Reviews, pricing, booking, dashboard — all together makes this project look like a real startup product.
            </p>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function ViewFAQ() {
    return (
      <PageWrap>
        <SectionHeader
          kicker="FAQ"
          title="Clear answers for premium customers"
          desc="FAQ removes friction and makes the project feel like a real business website."
        />

        <div className="mt-7 grid gap-4 lg:grid-cols-2">
          {FAQS.map((f) => (
            <Card key={f.q} className="p-7">
              <p className="text-lg font-black text-white">{f.q}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/60">{f.a}</p>
            </Card>
          ))}
        </div>

        <div className="mt-10">
          <Card className="p-7 md:p-9">
            <p className="text-xs font-black tracking-[0.35em] text-white/50">POLICY</p>
            <h3 className="mt-3 text-2xl font-black text-white">Basic rental rules</h3>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {[
                ["Verification", "CNIC + License required"],
                ["Deposit", "Refund 24–72 hours"],
                ["Delivery", "Major cities supported"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm font-black text-white">{k}</p>
                  <p className="mt-2 text-sm text-white/60">{v}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function ViewAbout() {
    return (
      <PageWrap>
        <SectionHeader
          kicker="ABOUT"
          title="A brand story that feels real"
          desc="Your classmates will think this is a real premium startup. That's the goal."
          right={
            <Button variant="soft" onClick={() => goto("contact")}>
              Contact <MiniIcon name="arrow" />
            </Button>
          }
        />

        <div className="mt-7 grid gap-4 lg:grid-cols-3">
          <Card className="p-7 lg:col-span-2">
            <p className="text-lg font-black text-white">Who we are</p>
            <p className="mt-3 text-sm leading-relaxed text-white/60">
              {BRAND.name} is a premium car rental platform designed for customers who care about experience.
              Our goal is to deliver a clean, cinematic product feel — from the website to the ride.
              <br />
              <br />
              This project is built as a portfolio demo: no database, no external libraries, but it still looks like
              a real brand.
            </p>

            <Divider />

            <div className="grid gap-3 md:grid-cols-3">
              {[
                ["Premium UI", "Luxury product feel"],
                ["Fast booking", "Simple flow"],
                ["No DB", "LocalStorage demo"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm font-black text-white">{k}</p>
                  <p className="mt-2 text-sm text-white/60">{v}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-7">
            <p className="text-lg font-black text-white">Brand Values</p>
            <div className="mt-4 grid gap-3">
              {[
                ["Detailing", "Cars delivered spotless"],
                ["Timing", "Professional punctuality"],
                ["Privacy", "Premium customers first"],
                ["Quality", "Luxury standard always"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-black text-white">{k}</p>
                  <p className="mt-1 text-sm text-white/60">{v}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function ViewContact() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [msg, setMsg] = useState("");

    function submit() {
      if (!name.trim()) return toast("Name required", "bad");
      if (!isValidEmail(email)) return toast("Valid email required", "bad");
      if (msg.trim().length < 10) return toast("Message too short", "bad");

      toast("Message sent (demo)", "ok");
      setName("");
      setEmail("");
      setMsg("");
    }

    return (
      <PageWrap>
        <SectionHeader
          kicker="CONTACT"
          title="Talk to concierge"
          desc="This contact page makes your project feel like a real premium service."
        />

        <div className="mt-7 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Card className="p-7 md:p-9">
            <p className="text-lg font-black text-white">Send a message</p>
            <p className="mt-2 text-sm text-white/60">
              Demo form. No backend. But professional UI.
            </p>

            <div className="mt-6 grid gap-4">
              <Field label="Full name">
                <Input value={name} onChange={setName} placeholder="Your name" />
              </Field>

              <Field label="Email">
                <Input value={email} onChange={setEmail} placeholder="you@email.com" type="email" />
              </Field>

              <Field label="Message">
                <Textarea value={msg} onChange={setMsg} placeholder="Tell us what you need..." />
              </Field>

              <Button variant="primary" onClick={submit}>
                Send <MiniIcon name="arrow" />
              </Button>
            </div>
          </Card>

          <Card className="p-7 md:p-9">
            <p className="text-lg font-black text-white">Contact info</p>
            <div className="mt-5 grid gap-3 text-sm text-white/60">
              <p className="flex items-center gap-2">
                <MiniIcon name="mail" /> support@{BRAND.domain}
              </p>
              <p className="flex items-center gap-2">
                <MiniIcon name="phone" /> +92 300 0000000
              </p>
              <p className="flex items-center gap-2">
                <MiniIcon name="pin" /> Lahore • Karachi • Islamabad
              </p>
            </div>

            <Divider />

            <p className="text-sm font-semibold text-white">Hours</p>
            <div className="mt-3 grid gap-2 text-sm text-white/60">
              <p>Mon–Sat: 10am–10pm</p>
              <p>Sun: VIP bookings only</p>
            </div>

            <Divider />

            <Button
              variant="soft"
              onClick={() => {
                toast("WhatsApp opened (demo)", "ok");
              }}
              className="w-full"
            >
              WhatsApp <MiniIcon name="arrow" />
            </Button>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function ViewLogin() {
    return (
      <PageWrap>
        <SectionHeader
          kicker="LOGIN"
          title="Access dashboard"
          desc="Fake login (no database). Use credentials below for demo."
        />

        <div className="mt-7 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <Card className="p-7 md:p-9">
            <p className="text-lg font-black text-white">Admin Login</p>
            <p className="mt-2 text-sm text-white/60">
              Use: <span className="font-semibold text-white">admin@luxedrive.pk</span> /{" "}
              <span className="font-semibold text-white">admin123</span>
            </p>

            <div className="mt-6 grid gap-4">
              <Field label="Email">
                <Input value={loginEmail} onChange={setLoginEmail} type="email" />
              </Field>
              <Field label="Password">
                <Input value={loginPass} onChange={setLoginPass} type="password" />
              </Field>

              <Button variant="primary" onClick={login}>
                Login <MiniIcon name="lock" />
              </Button>

              <Button variant="ghost" onClick={() => goto("home")}>
                Back to Home <MiniIcon name="arrow" />
              </Button>
            </div>
          </Card>

          <Card className="p-7 md:p-9">
            <p className="text-lg font-black text-white">Demo Users</p>
            <p className="mt-2 text-sm text-white/60">
              You can show your classmates two roles.
            </p>

            <div className="mt-5 grid gap-3">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm font-black text-white">Admin</p>
                <p className="mt-2 text-sm text-white/60">
                  Email: <span className="text-white">admin@luxedrive.pk</span>
                  <br />
                  Pass: <span className="text-white">admin123</span>
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm font-black text-white">User</p>
                <p className="mt-2 text-sm text-white/60">
                  Email: <span className="text-white">user@luxedrive.pk</span>
                  <br />
                  Pass: <span className="text-white">user123</span>
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm font-black text-white">Note</p>
                <p className="mt-2 text-sm text-white/60">
                  This is UI-only. No database. Perfect for portfolio & class demo.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </PageWrap>
    );
  }

  function ViewDashboard() {
    if (!authed) {
      return (
        <PageWrap>
          <SectionHeader
            kicker="DASHBOARD"
            title="Admin panel (login required)"
            desc="This page makes the project feel like a real product."
            right={
              <Button variant="primary" onClick={() => goto("login")}>
                Login <MiniIcon name="arrow" />
              </Button>
            }
          />

          <div className="mt-7">
            <Card className="p-7">
              <p className="text-lg font-black text-white">Access denied</p>
              <p className="mt-2 text-sm text-white/60">
                Please login to view bookings, stats, and admin actions.
              </p>
            </Card>
          </div>
        </PageWrap>
      );
    }

    const recent = bookings.slice(0, 6);

    const tagStats = useMemo(() => {
      const map = new Map<string, number>();
      CARS.forEach((c) => c.tags.forEach((t) => map.set(t, (map.get(t) || 0) + 1)));
      return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 9);
    }, []);

    const categoryStats = useMemo(() => {
      const map = new Map<string, number>();
      CARS.forEach((c) => map.set(c.category, (map.get(c.category) || 0) + 1));
      return [...map.entries()].sort((a, b) => b[1] - a[1]);
    }, []);

    return (
      <PageWrap>
        <SectionHeader
          kicker="DASHBOARD"
          title="Bookings • Analytics • Admin Actions"
          desc="No chart libraries — still looks like analytics. Real premium admin vibe."
          right={
            <div className="flex gap-2">
              <Button variant="soft" onClick={() => goto("cars")}>
                Fleet <MiniIcon name="arrow" />
              </Button>
              <Button variant="danger" onClick={logout}>
                Logout <MiniIcon name="arrow" />
              </Button>
            </div>
          }
        />

        {/* KPIs */}
        <div className="mt-7 grid gap-4 md:grid-cols-4">
          <Card className="p-6">
            <p className="text-xs font-semibold text-white/55">Total Bookings</p>
            <p className="mt-2 text-3xl font-black text-white">{dashboardStats.totalBookings}</p>
            <p className="mt-2 text-xs text-white/45">LocalStorage based</p>
          </Card>

          <Card className="p-6">
            <p className="text-xs font-semibold text-white/55">Revenue (demo)</p>
            <p className="mt-2 text-3xl font-black text-white">{formatCompact(dashboardStats.revenue)}</p>
            <p className="mt-2 text-xs text-white/45">Sum of totals</p>
          </Card>

          <Card className="p-6">
            <p className="text-xs font-semibold text-white/55">Pending</p>
            <p className="mt-2 text-3xl font-black text-white">{dashboardStats.pending}</p>
            <p className="mt-2 text-xs text-white/45">Needs confirmation</p>
          </Card>

          <Card className="p-6">
            <p className="text-xs font-semibold text-white/55">Confirmed</p>
            <p className="mt-2 text-3xl font-black text-white">{dashboardStats.confirmed}</p>
            <p className="mt-2 text-xs text-white/45">Ready bookings</p>
          </Card>
        </div>

        {/* Analytics cards */}
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Card className="p-7 lg:col-span-2">
            <p className="text-sm font-semibold text-white">Fleet by Category</p>
            <p className="mt-1 text-xs text-white/55">A “chart-feel” UI using progress bars.</p>

            <div className="mt-5 grid gap-3">
              {categoryStats.map(([cat, count]) => {
                const pct = Math.round((count / CARS.length) * 100);
                return (
                  <div key={cat} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-white">{cat}</p>
                      <p className="text-xs text-white/55">
                        {count} cars • <span className="font-semibold text-white">{pct}%</span>
                      </p>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/8">
                      <div className="h-full rounded-full bg-white/70" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-7">
            <p className="text-sm font-semibold text-white">Top Tags</p>
            <p className="mt-1 text-xs text-white/55">Most common features.</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {tagStats.map(([tag, count]) => (
                <Badge key={tag} tone={count >= 3 ? "vip" : "muted"}>
                  {tag} • {count}
                </Badge>
              ))}
            </div>

            <Divider />

            <p className="text-sm font-semibold text-white">Saved Cars</p>
            <p className="mt-2 text-2xl font-black text-white">{dashboardStats.savedCount}</p>
          </Card>
        </div>

        {/* Bookings table */}
        <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
          <Card className="p-7">
            <p className="text-sm font-semibold text-white">Recent Bookings</p>
            <p className="mt-1 text-xs text-white/55">
              Manage bookings like a real admin panel.
            </p>

            <div className="mt-5 grid gap-3">
              {bookings.length === 0 ? (
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
                  <p className="text-sm font-semibold text-white">No bookings yet</p>
                  <p className="mt-2 text-sm text-white/60">
                    Go to Cars → Book Now to create demo bookings.
                  </p>
                  <div className="mt-4">
                    <Button variant="primary" onClick={() => goto("cars")}>
                      Browse Cars <MiniIcon name="arrow" />
                    </Button>
                  </div>
                </div>
              ) : (
                recent.map((b) => {
                  const car = CARS.find((c) => c.id === b.carId);
                  const statusTone =
                    b.status === "Confirmed" ? "vip" : b.status === "Cancelled" ? "hot" : "muted";

                  return (
                    <div key={b.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="flex items-start gap-3">
                          <div className="grid h-12 w-12 place-items-center rounded-3xl border border-white/10 bg-white/6 text-2xl">
                            {car?.image ?? "◆"}
                          </div>
                          <div>
                            <p className="text-sm font-black text-white">{b.carName}</p>
                            <p className="mt-1 text-xs text-white/55">
                              {b.customer.name} • {b.customer.city} • {b.days} days
                            </p>
                            <p className="mt-1 text-xs text-white/45">
                              {b.startDate} → {b.endDate}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <Badge tone={statusTone as any}>{b.status}</Badge>
                          <p className="mt-3 text-sm font-black text-white">{formatPKR(b.total)}</p>
                          <p className="mt-1 text-xs text-white/45">
                            Base {formatPKR(b.basePrice)} + Add {formatPKR(b.addOnCost)} + Dep {formatPKR(car?.deposit ?? 0)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                        <Button
                          variant="soft"
                          onClick={() => updateBookingStatus(b.id, "Confirmed")}
                          disabled={b.status === "Confirmed"}
                        >
                          Confirm <MiniIcon name="arrow" />
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => updateBookingStatus(b.id, "Pending")}
                          disabled={b.status === "Pending"}
                        >
                          Pending <MiniIcon name="arrow" />
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => updateBookingStatus(b.id, "Cancelled")}
                          disabled={b.status === "Cancelled"}
                        >
                          Cancel <MiniIcon name="arrow" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          <Card className="p-7">
            <p className="text-sm font-semibold text-white">Admin Actions</p>
            <p className="mt-1 text-xs text-white/55">UI-only actions (portfolio).</p>

            <div className="mt-5 grid gap-2">
              <Button
                variant="primary"
                onClick={() => {
                  toast("Maintenance complete", "ok");
                }}
                className="w-full"
              >
                Run Maintenance <MiniIcon name="bolt" />
              </Button>

              <Button
                variant="soft"
                onClick={() => {
                  toast("Report exported (demo)", "ok");
                }}
                className="w-full"
              >
                Export Report <MiniIcon name="arrow" />
              </Button>

              <Button
                variant="ghost"
                onClick={() => {
                  setBookings([]);
                  toast("Bookings cleared", "warn");
                }}
                className="w-full"
              >
                Clear Bookings <MiniIcon name="arrow" />
              </Button>

              <Button
                variant="danger"
                onClick={() => {
                  setSaved([]);
                  toast("Saved cleared", "warn");
                }}
                className="w-full"
              >
                Clear Saved <MiniIcon name="arrow" />
              </Button>
            </div>

            <Divider />

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm font-semibold text-white">Pro Tip</p>
              <p className="mt-2 text-sm text-white/60">
                Class demo ke liye 2–3 bookings create karo, phir dashboard open karke statuses change karo.
                Full startup feel aayega.
              </p>
            </div>
          </Card>
        </div>
      </PageWrap>
    );
  }

  /* ----------------------------- Router ----------------------------- */

  function ViewRouter() {
    if (view === "home") return <ViewHome />;
    if (view === "cars") return <ViewCars />;
    if (view === "car") return <ViewCarDetails />;
    if (view === "booking") return <ViewBooking />;
    if (view === "pricing") return <ViewPricing />;
    if (view === "reviews") return <ViewReviews />;
    if (view === "faq") return <ViewFAQ />;
    if (view === "about") return <ViewAbout />;
    if (view === "contact") return <ViewContact />;
    if (view === "login") return <ViewLogin />;
    return <ViewDashboard />;
  }

  /* ----------------------------- Render ----------------------------- */

  return (
    <div ref={topRef} className="min-h-screen text-white">
      {bg}
      <TopNav />
      <Toast />
      <ViewRouter />
      <Footer />
    </div>
  );
}
