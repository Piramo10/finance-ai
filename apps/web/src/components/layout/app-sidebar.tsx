"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Bot,
  CreditCard,
  Home,
  Settings,
  Tags,
  TrendingUp,
} from "lucide-react";

type NavItemProps = {
  label: string;
  href: string;
  icon: typeof Home;
};

function NavItem({ label, href, icon: Icon }: NavItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`flex h-12 w-full items-center gap-4 rounded-xl px-4 text-sm font-medium transition ${
        isActive
          ? "bg-emerald-400/15 text-emerald-300 ring-1 ring-emerald-300/20"
          : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
      }`}
    >
      <Icon className="size-5" />
      {label}
    </Link>
  );
}

export function AppSidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[268px] border-r border-[#1a2d47] bg-[#061426] p-5 lg:relative lg:block">
      <div className="flex h-12 items-center gap-3 px-3">
        <TrendingUp className="size-8 text-emerald-400" />

        <h1 className="text-2xl font-bold tracking-tight text-white">
          Finance <span className="text-emerald-400">AI</span>
        </h1>
      </div>

      <nav className="mt-9 space-y-2">
        <NavItem label="Dashboard" href="/dashboard" icon={Home} />

        <NavItem label="Transações" href="/transacoes" icon={ArrowLeftRight} />

        <NavItem label="Contas" href="/contas" icon={CreditCard} />

        <NavItem label="Categorias" href="/categorias" icon={Tags} />

        <NavItem label="Relatórios" href="/relatorios" icon={BarChart3} />

        <NavItem label="Configurações" href="/configuracoes" icon={Settings} />
      </nav>

      <div className="absolute bottom-14 left-5 right-5 rounded-2xl border border-[#1d3858] bg-[#091a31] p-5">
        <span className="grid size-11 place-items-center rounded-xl bg-cyan-400/15 text-cyan-300">
          <Bot className="size-5" />
        </span>

        <p className="mt-4 font-semibold text-white">Finance AI</p>

        <p className="mt-1 text-sm leading-5 text-[#94afd2]">
          Seus dados, suas decisões.
          <br />
          Com a ajuda da inteligência.
        </p>
      </div>
    </aside>
  );
}
