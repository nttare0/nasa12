// shadcn-svelte class merger (clsx + tailwind-merge).
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Date helpers — all dates handled as YYYY-MM-DD strings to avoid timezone drift.

export function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function daysBetween(startStr, endStr) {
  const a = new Date(startStr + 'T00:00:00');
  const b = new Date(endStr + 'T00:00:00');
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function formatDistance(km) {
  const n = parseFloat(km);
  if (isNaN(n)) return '—';
  if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M km';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K km';
  return n.toFixed(0) + ' km';
}

export function formatSpeed(kps) {
  const n = parseFloat(kps);
  if (isNaN(n)) return '—';
  return n.toFixed(2) + ' km/s';
}

export function formatDiameter(min, max) {
  if (min == null || max == null) return '—';
  return `${min.toFixed(3)} – ${max.toFixed(3)} km`;
}

export const APOD_MIN_DATE = '1995-06-16';
