'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { NAVIGATION } from '@/lib/site/content';

export function SiteHeader({ whatsappHref, whatsappLabel }: { whatsappHref: string; whatsappLabel: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Fecha o menu ao navegar.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/85">
      <div className="container-site flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" className="shrink-0 rounded-sm" aria-label="Máxima Contabilidade MS, página inicial">
          <Image
            src="/images/marca/logo-horizontal.png"
            alt="Máxima Assessoria Contábil"
            width={270}
            height={60}
            priority
            className="h-9 w-auto sm:h-10"
          />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAVIGATION.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={[
                    'inline-flex min-h-11 items-center rounded-[4px] px-3 text-[0.98rem] font-medium text-ink no-underline transition-colors duration-200',
                    // Item ativo: a "luz" do cobogó (tom aceso); hover: sublinhado dourado.
                    isActive(item.href)
                      ? 'bg-lit'
                      : 'decoration-gold decoration-2 underline-offset-[0.4em] hover:underline',
                  ].join(' ')}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a href={whatsappHref} className="btn btn-primary btn-sm hidden sm:inline-flex" target="_blank" rel="noopener noreferrer">
            <WhatsappIcon size={17} />
            <span>{whatsappLabel}</span>
            <span className="sr-only"> (WhatsApp, abre em nova aba)</span>
          </a>
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md text-ink lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden size={24} /> : <Menu aria-hidden size={24} />}
            <span className="sr-only">{open ? 'Fechar menu' : 'Abrir menu'}</span>
          </button>
        </div>
      </div>

      <div
        id={panelId}
        hidden={!open}
        className="border-t border-line bg-paper shadow-[0_18px_30px_-20px_rgb(19_36_63/0.45)] lg:hidden"
      >
        <nav aria-label="Principal (celular)" className="container-site py-3">
          <ul className="divide-y divide-line">
            {NAVIGATION.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className="flex min-h-13 items-center font-display text-[1.25rem] text-ink no-underline aria-[current=page]:text-gold-text"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <a href={whatsappHref} className="btn btn-primary btn-lg mt-4 w-full sm:hidden" target="_blank" rel="noopener noreferrer">
            <WhatsappIcon size={20} />
            Chamar no WhatsApp
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
