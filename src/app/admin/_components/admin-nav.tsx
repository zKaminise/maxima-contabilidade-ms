'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  BarChart3,
  BookA,
  CalendarClock,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  Inbox,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import type { AppRole } from '@/types/database';

const ITEMS = [
  { href: '/admin', label: 'Visão geral', icon: LayoutDashboard, exact: true },
  { href: '/admin/blog', label: 'Blog', icon: Newspaper },
  { href: '/admin/sugestoes', label: 'Sugestões', icon: Inbox },
  { href: '/admin/glossario', label: 'Glossário', icon: BookA },
  { href: '/admin/revisoes', label: 'Revisões', icon: CalendarClock },
  { href: '/admin/acessos', label: 'Acessos', icon: BarChart3 },
  { href: '/admin/categorias', label: 'Categorias', icon: FolderTree },
  { href: '/admin/links', label: 'Links úteis', icon: Link2 },
  { href: '/admin/configuracoes', label: 'Configurações', icon: Settings, adminOnly: true },
  { href: '/admin/usuarios', label: 'Usuários', icon: Users, adminOnly: true },
  { href: '/admin/conta', label: 'Minha conta', icon: UserRound },
];

export function AdminNav({ role, name, email, signOut }: { role: AppRole; name: string; email: string; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  const nav = (
    <nav aria-label="Painel" className="flex flex-1 flex-col">
      <ul className="space-y-0.5">
        {ITEMS.filter((i) => !i.adminOnly || role === 'admin').map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active(item.href, item.exact) ? 'page' : undefined}
              className="flex min-h-10 items-center gap-3 rounded-md px-3 text-[0.95rem] text-text hover:bg-lilac aria-[current=page]:bg-ink aria-[current=page]:text-white"
            >
              <item.icon aria-hidden size={18} strokeWidth={1.75} />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-auto border-t border-line pt-4">
        <p className="truncate px-3 text-sm font-medium text-ink" title={name}>{name}</p>
        <p className="truncate px-3 text-xs text-muted" title={email}>{email}</p>
        <p className="px-3 text-xs text-muted">{role === 'admin' ? 'Administrador' : 'Editor'}</p>
        <a href="/" target="_blank" rel="noopener noreferrer" className="mt-3 flex min-h-10 items-center gap-3 rounded-md px-3 text-sm text-text hover:bg-lilac">
          <ExternalLink aria-hidden size={16} /> Ver o site
        </a>
        <form action={signOut}>
          <button type="submit" className="flex min-h-10 w-full items-center gap-3 rounded-md px-3 text-sm text-text hover:bg-lilac">
            <LogOut aria-hidden size={16} /> Sair
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <Link href="/admin" aria-label="Visão geral do painel">
          <Image src="/images/marca/logo-horizontal.png" alt="Máxima" width={180} height={40} className="h-8 w-auto" />
        </Link>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="admin-menu" className="inline-flex size-11 items-center justify-center">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
          <span className="sr-only">{open ? 'Fechar menu' : 'Abrir menu'}</span>
        </button>
      </header>
      <div id="admin-menu" hidden={!open} className="border-b border-line bg-white p-4 lg:hidden">{nav}</div>
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-white p-4 lg:flex">
        <Link href="/admin" className="mb-8 px-2 pt-2" aria-label="Visão geral do painel">
          <Image src="/images/marca/logo-horizontal.png" alt="Máxima" width={200} height={44} className="h-9 w-auto" />
        </Link>
        {nav}
      </aside>
    </>
  );
}
