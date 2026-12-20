import type { Category, CategoryFilter } from '../shared/types';

export const categoryLabels: Record<CategoryFilter, string> = {
  all: 'Toutes les envies',
  cinema: 'Cinéma',
  restaurant: 'Restaurant',
  spa: 'Spa & bien-être',
};

export const categoryShortLabels: Record<Category, string> = {
  cinema: 'Cinéma',
  restaurant: 'Restaurant',
  spa: 'Spa',
};

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(`${date}T12:00:00`));
}

export function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
}

export function today(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}
