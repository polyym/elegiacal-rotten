import type { NavItem } from '@/types/content';

/** Primary navigation items displayed in the main navbar. */
export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'home', label: 'Home', link: '/' },
  { id: 'about', label: 'About', link: '/about' },
  { id: 'quote', label: 'Quote', link: '/quote' },
  { id: 'support', label: 'Contact Me', link: '/support' },
] as const;

/** Secondary navigation items for content filtering. */
export const SECONDARY_NAV_ITEMS: readonly NavItem[] = [
  { id: 'allpost', label: 'All Posts', link: '/' },
  { id: 'poems', label: 'Poems', link: '/poems' },
  { id: 'short-stories', label: 'Short Stories', link: '/short-stories' },
] as const;

/** Site metadata and configuration. */
export const SITE_CONFIG = {
  name: 'elegiacal & rotten',
  description: 'A place where people can poetically express themselves.',
  tagline: 'Expression through words.',
  url: 'https://elegiacal-rotten.netlify.app',
} as const;

/** Type for site configuration. */
export type SiteConfig = typeof SITE_CONFIG;
