'use client';

import { useSyncExternalStore } from 'react';
import { countdownText, daysUntil } from '@/lib/site/hero';

const never = () => () => {};

/** A página fica guardada em cache por algumas horas; no navegador, a contagem é sempre a de hoje. */
export function DaysLeft({ date, initial }: { date: string; initial: number }) {
  const days = useSyncExternalStore(never, () => daysUntil(date) ?? initial, () => initial);
  return countdownText(days);
}
