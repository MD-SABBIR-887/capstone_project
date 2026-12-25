import { COLORS, FONTS } from './constant';

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Copy COLORS and FONTS into CSS variables: COLORS.primaryDark -> var(--color-primary-dark). */
export function applyTheme(root = document.documentElement) {
  Object.entries(COLORS).forEach(([name, value]) => root.style.setProperty(`--color-${kebab(name)}`, value));
  Object.entries(FONTS).forEach(([name, value]) => root.style.setProperty(`--font-${kebab(name)}`, value));
}
