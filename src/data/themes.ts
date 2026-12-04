import type { ThemeId } from '../types/tracking';

export const THEME_STORAGE_KEY = 'filo_takip_theme_v1';
export const CUSTOM_PRIMARY_STORAGE_KEY = 'filo_takip_custom_primary_v1';
export const DEFAULT_THEME_ID: ThemeId = 'zinc-light';

export interface ThemeSwatches {
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  neutral: string;
}

export interface ThemeOption {
  id: ThemeId;
  label: string;
  group: 'daisyui' | 'custom';
  isDark: boolean;
  swatches: ThemeSwatches;
}

export const CUSTOM_THEMES: ThemeOption[] = [
  {
    id: 'zinc-light',
    label: 'Zinc Light',
    group: 'custom',
    isDark: false,
    swatches: {
      surface: '#ffffff',
      primary: '#18181b',
      secondary: '#3f3f46',
      accent: '#0ea5e9',
      neutral: '#f4f4f5',
    },
  },
  {
    id: 'carbon-dark',
    label: 'Carbon Dark',
    group: 'custom',
    isDark: true,
    swatches: {
      surface: '#111113',
      primary: '#3b82f6',
      secondary: '#d4d4d8',
      accent: '#22c55e',
      neutral: '#1f1f23',
    },
  },
  {
    id: 'logistics-navy',
    label: 'Logistics Navy',
    group: 'custom',
    isDark: true,
    swatches: {
      surface: '#0c192c',
      primary: '#0ea5e9',
      secondary: '#cbd5e1',
      accent: '#34d399',
      neutral: '#162c4a',
    },
  },
  {
    id: 'emerald-ops',
    label: 'Emerald Ops',
    group: 'custom',
    isDark: true,
    swatches: {
      surface: '#0a1a14',
      primary: '#10b981',
      secondary: '#a7f3d0',
      accent: '#fbbf24',
      neutral: '#132e24',
    },
  },
  {
    id: 'tema-1',
    label: 'Tema-1',
    group: 'custom',
    isDark: false,
    swatches: {
      surface: '#F5F0BB',
      primary: '#73A9AD',
      secondary: '#B3C890',
      accent: '#DBDFAA',
      neutral: '#32484A',
    },
  },
  {
    id: 'tema-2',
    label: 'Tema-2',
    group: 'custom',
    isDark: false,
    swatches: {
      surface: '#F9F9F9',
      primary: '#6886C5',
      secondary: '#FFACB7',
      accent: '#FFE0AC',
      neutral: '#3A4A6B',
    },
  },
  {
    id: 'tema-3',
    label: 'Tema-3',
    group: 'custom',
    isDark: false,
    swatches: {
      surface: '#FFC7C7',
      primary: '#6C476E',
      secondary: '#DC7646',
      accent: '#A45C5C',
      neutral: '#4A2C4C',
    },
  },
  {
    id: 'tema-4',
    label: 'Tema-4',
    group: 'custom',
    isDark: false,
    swatches: {
      surface: '#F7FB76',
      primary: '#2D7D8F',
      secondary: '#8DED8E',
      accent: '#FA5555',
      neutral: '#1E5461',
    },
  },
  {
    id: 'tema-5',
    label: 'Tema-5',
    group: 'custom',
    isDark: false,
    swatches: {
      surface: '#FFEAD3',
      primary: '#D46743',
      secondary: '#BFE7EA',
      accent: '#E89B5B',
      neutral: '#5A3122',
    },
  },
  {
    id: 'tema-6',
    label: 'Tema-6',
    group: 'custom',
    isDark: true,
    swatches: {
      surface: '#363062',
      primary: '#818FB4',
      secondary: '#F5E8C7',
      accent: '#435585',
      neutral: '#262147',
    },
  },
  {
    id: 'tema-7',
    label: 'Tema-7',
    group: 'custom',
    isDark: true,
    swatches: {
      surface: '#272932',
      primary: '#1C7293',
      secondary: '#B9E3C6',
      accent: '#F1F2EB',
      neutral: '#1C1E26',
    },
  },
  {
    id: 'tema-8',
    label: 'Tema-8',
    group: 'custom',
    isDark: false,
    swatches: {
      surface: '#B6E1E0',
      primary: '#E8630A',
      secondary: '#2B4353',
      accent: '#9CD3D3',
      neutral: '#2B4353',
    },
  },
  {
    id: 'tema-9',
    label: 'Tema-9',
    group: 'custom',
    isDark: false,
    swatches: {
      surface: '#F5F5F0',
      primary: '#5D866C',
      secondary: '#C2A68C',
      accent: '#E6D8C3',
      neutral: '#3C5746',
    },
  },
  {
    id: 'tema-10',
    label: 'Tema-10',
    group: 'custom',
    isDark: true,
    swatches: {
      surface: '#28301C',
      primary: '#9A7E3B',
      secondary: '#D2CF9A',
      accent: '#323D25',
      neutral: '#1F2515',
    },
  },
];

export const DAISYUI_THEMES: ThemeOption[] = [
  {
    id: 'light',
    label: 'Light',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(45% 0.24 277.023)',
      secondary: 'oklch(65% 0.241 354.308)',
      accent: 'oklch(77% 0.152 181.912)',
      neutral: 'oklch(14% 0.005 285.823)',
    },
  },
  {
    id: 'dark',
    label: 'Dark',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(25.33% 0.016 252.42)',
      primary: 'oklch(58% 0.233 277.117)',
      secondary: 'oklch(65% 0.241 354.308)',
      accent: 'oklch(77% 0.152 181.912)',
      neutral: 'oklch(14% 0.005 285.823)',
    },
  },
  {
    id: 'cupcake',
    label: 'Cupcake',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(97.788% 0.004 56.375)',
      primary: 'oklch(85% 0.138 181.071)',
      secondary: 'oklch(89% 0.061 343.231)',
      accent: 'oklch(90% 0.076 70.697)',
      neutral: 'oklch(27% 0.006 286.033)',
    },
  },
  {
    id: 'bumblebee',
    label: 'Bumblebee',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(85% 0.199 91.936)',
      secondary: 'oklch(75% 0.183 55.934)',
      accent: 'oklch(0% 0 0)',
      neutral: 'oklch(37% 0.01 67.558)',
    },
  },
  {
    id: 'emerald',
    label: 'Emerald',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(76.662% 0.135 153.45)',
      secondary: 'oklch(61.302% 0.202 261.294)',
      accent: 'oklch(72.772% 0.149 33.2)',
      neutral: 'oklch(35.519% 0.032 262.988)',
    },
  },
  {
    id: 'corporate',
    label: 'Corporate',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(58% 0.158 241.966)',
      secondary: 'oklch(55% 0.046 257.417)',
      accent: 'oklch(60% 0.118 184.704)',
      neutral: 'oklch(0% 0 0)',
    },
  },
  {
    id: 'synthwave',
    label: 'Synthwave',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(15% 0.09 281.288)',
      primary: 'oklch(71% 0.202 349.761)',
      secondary: 'oklch(82% 0.111 230.318)',
      accent: 'oklch(75% 0.183 55.934)',
      neutral: 'oklch(45% 0.24 277.023)',
    },
  },
  {
    id: 'retro',
    label: 'Retro',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(91.637% 0.034 90.515)',
      primary: 'oklch(80% 0.114 19.571)',
      secondary: 'oklch(92% 0.084 155.995)',
      accent: 'oklch(68% 0.162 75.834)',
      neutral: 'oklch(44% 0.011 73.639)',
    },
  },
  {
    id: 'cyberpunk',
    label: 'Cyberpunk',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(94.51% 0.179 104.32)',
      primary: 'oklch(74.22% 0.209 6.35)',
      secondary: 'oklch(83.33% 0.184 204.72)',
      accent: 'oklch(71.86% 0.217 310.43)',
      neutral: 'oklch(23.04% 0.065 269.31)',
    },
  },
  {
    id: 'valentine',
    label: 'Valentine',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(97% 0.014 343.198)',
      primary: 'oklch(65% 0.241 354.308)',
      secondary: 'oklch(62% 0.265 303.9)',
      accent: 'oklch(82% 0.111 230.318)',
      neutral: 'oklch(40% 0.153 2.432)',
    },
  },
  {
    id: 'halloween',
    label: 'Halloween',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(21% 0.006 56.043)',
      primary: 'oklch(77.48% 0.204 60.62)',
      secondary: 'oklch(45.98% 0.248 305.03)',
      accent: 'oklch(64.8% 0.223 136.073)',
      neutral: 'oklch(24.371% 0.046 65.681)',
    },
  },
  {
    id: 'garden',
    label: 'Garden',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(92.951% 0.002 17.197)',
      primary: 'oklch(62.45% 0.278 3.836)',
      secondary: 'oklch(48.495% 0.11 355.095)',
      accent: 'oklch(56.273% 0.054 154.39)',
      neutral: 'oklch(24.155% 0.049 89.07)',
    },
  },
  {
    id: 'forest',
    label: 'Forest',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(20.84% 0.008 17.911)',
      primary: 'oklch(68.628% 0.185 148.958)',
      secondary: 'oklch(69.776% 0.135 168.327)',
      accent: 'oklch(70.628% 0.119 185.713)',
      neutral: 'oklch(30.698% 0.039 171.364)',
    },
  },
  {
    id: 'aqua',
    label: 'Aqua',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(37% 0.146 265.522)',
      primary: 'oklch(85.661% 0.144 198.645)',
      secondary: 'oklch(60.682% 0.108 309.782)',
      accent: 'oklch(93.426% 0.102 94.555)',
      neutral: 'oklch(27% 0.146 265.522)',
    },
  },
  {
    id: 'lofi',
    label: 'Lofi',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(15.906% 0 0)',
      secondary: 'oklch(21.455% 0.001 17.278)',
      accent: 'oklch(26.861% 0 0)',
      neutral: 'oklch(0% 0 0)',
    },
  },
  {
    id: 'pastel',
    label: 'Pastel',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(90% 0.063 306.703)',
      secondary: 'oklch(89% 0.058 10.001)',
      accent: 'oklch(90% 0.093 164.15)',
      neutral: 'oklch(55% 0.046 257.417)',
    },
  },
  {
    id: 'fantasy',
    label: 'Fantasy',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(37.45% 0.189 325.02)',
      secondary: 'oklch(53.92% 0.162 241.36)',
      accent: 'oklch(75.98% 0.204 56.72)',
      neutral: 'oklch(27.807% 0.029 256.847)',
    },
  },
  {
    id: 'wireframe',
    label: 'Wireframe',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(87% 0 0)',
      secondary: 'oklch(72% 0 0)',
      accent: 'oklch(55% 0 0)',
      neutral: 'oklch(20% 0 0)',
    },
  },
  {
    id: 'black',
    label: 'Black',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(0% 0 0)',
      primary: 'oklch(35% 0 0)',
      secondary: 'oklch(50% 0 0)',
      accent: 'oklch(70% 0 0)',
      neutral: 'oklch(20% 0 0)',
    },
  },
  {
    id: 'luxury',
    label: 'Luxury',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(14.076% 0.004 285.822)',
      primary: 'oklch(100% 0 0)',
      secondary: 'oklch(27.581% 0.064 261.069)',
      accent: 'oklch(36.674% 0.051 338.825)',
      neutral: 'oklch(24.27% 0.057 59.825)',
    },
  },
  {
    id: 'dracula',
    label: 'Dracula',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(28.822% 0.022 277.508)',
      primary: 'oklch(75.461% 0.183 346.812)',
      secondary: 'oklch(74.202% 0.148 301.883)',
      accent: 'oklch(83.392% 0.124 66.558)',
      neutral: 'oklch(39.445% 0.032 275.524)',
    },
  },
  {
    id: 'cmyk',
    label: 'CMYK',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(71.772% 0.133 239.443)',
      secondary: 'oklch(64.476% 0.202 359.339)',
      accent: 'oklch(94.228% 0.189 105.306)',
      neutral: 'oklch(21.778% 0 0)',
    },
  },
  {
    id: 'autumn',
    label: 'Autumn',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(95.814% 0 0)',
      primary: 'oklch(40.723% 0.161 17.53)',
      secondary: 'oklch(61.676% 0.169 23.865)',
      accent: 'oklch(73.425% 0.094 60.729)',
      neutral: 'oklch(54.367% 0.037 51.902)',
    },
  },
  {
    id: 'business',
    label: 'Business',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(24.353% 0 0)',
      primary: 'oklch(41.703% 0.099 251.473)',
      secondary: 'oklch(64.092% 0.027 229.389)',
      accent: 'oklch(67.271% 0.167 35.791)',
      neutral: 'oklch(27.441% 0.013 253.041)',
    },
  },
  {
    id: 'acid',
    label: 'Acid',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(98% 0 0)',
      primary: 'oklch(71.9% 0.357 330.759)',
      secondary: 'oklch(73.37% 0.224 48.25)',
      accent: 'oklch(92.78% 0.264 122.962)',
      neutral: 'oklch(21.31% 0.128 278.68)',
    },
  },
  {
    id: 'lemonade',
    label: 'Lemonade',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(98.71% 0.02 123.72)',
      primary: 'oklch(58.92% 0.199 134.6)',
      secondary: 'oklch(77.75% 0.196 111.09)',
      accent: 'oklch(85.39% 0.201 100.73)',
      neutral: 'oklch(30.98% 0.075 108.6)',
    },
  },
  {
    id: 'night',
    label: 'Night',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(20.768% 0.039 265.754)',
      primary: 'oklch(75.351% 0.138 232.661)',
      secondary: 'oklch(68.011% 0.158 276.934)',
      accent: 'oklch(72.36% 0.176 350.048)',
      neutral: 'oklch(27.949% 0.036 260.03)',
    },
  },
  {
    id: 'coffee',
    label: 'Coffee',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(24% 0.023 329.708)',
      primary: 'oklch(71.996% 0.123 62.756)',
      secondary: 'oklch(34.465% 0.029 199.194)',
      accent: 'oklch(42.621% 0.074 224.389)',
      neutral: 'oklch(16.51% 0.015 326.261)',
    },
  },
  {
    id: 'winter',
    label: 'Winter',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(100% 0 0)',
      primary: 'oklch(56.86% 0.255 257.57)',
      secondary: 'oklch(42.551% 0.161 282.339)',
      accent: 'oklch(59.939% 0.191 335.171)',
      neutral: 'oklch(19.616% 0.063 257.651)',
    },
  },
  {
    id: 'dim',
    label: 'Dim',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(30.857% 0.023 264.149)',
      primary: 'oklch(86.133% 0.141 139.549)',
      secondary: 'oklch(73.375% 0.165 35.353)',
      accent: 'oklch(74.229% 0.133 311.379)',
      neutral: 'oklch(24.731% 0.02 264.094)',
    },
  },
  {
    id: 'nord',
    label: 'Nord',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(95.127% 0.007 260.731)',
      primary: 'oklch(59.435% 0.077 254.027)',
      secondary: 'oklch(69.651% 0.059 248.687)',
      accent: 'oklch(77.464% 0.062 217.469)',
      neutral: 'oklch(45.229% 0.035 264.131)',
    },
  },
  {
    id: 'sunset',
    label: 'Sunset',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(22% 0.019 237.69)',
      primary: 'oklch(74.703% 0.158 39.947)',
      secondary: 'oklch(72.537% 0.177 2.72)',
      accent: 'oklch(71.294% 0.166 299.844)',
      neutral: 'oklch(26% 0.019 237.69)',
    },
  },
  {
    id: 'caramellatte',
    label: 'Caramellatte',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(98% 0.016 73.684)',
      primary: 'oklch(0% 0 0)',
      secondary: 'oklch(22.45% 0.075 37.85)',
      accent: 'oklch(46.44% 0.111 37.85)',
      neutral: 'oklch(55% 0.195 38.402)',
    },
  },
  {
    id: 'abyss',
    label: 'Abyss',
    group: 'daisyui',
    isDark: true,
    swatches: {
      surface: 'oklch(20% 0.08 209)',
      primary: 'oklch(92% 0.2653 125)',
      secondary: 'oklch(83.27% 0.0764 298.3)',
      accent: 'oklch(43% 0 0)',
      neutral: 'oklch(30% 0.08 209)',
    },
  },
  {
    id: 'silk',
    label: 'Silk',
    group: 'daisyui',
    isDark: false,
    swatches: {
      surface: 'oklch(97% 0.0035 67.78)',
      primary: 'oklch(23.27% 0.0249 284.3)',
      secondary: 'oklch(50% 0.0249 284.3)',
      accent: 'oklch(70% 0.0249 284.3)',
      neutral: 'oklch(20% 0 0)',
    },
  },
];

export const ALL_THEMES: ThemeOption[] = [...CUSTOM_THEMES, ...DAISYUI_THEMES];

export const THEME_MAP: Record<ThemeId, ThemeOption> = ALL_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ThemeId, ThemeOption>
);

export const VALID_THEME_IDS = new Set<ThemeId>(ALL_THEMES.map((t) => t.id));
export const DARK_THEME_IDS = new Set<ThemeId>(
  ALL_THEMES.filter((t) => t.isDark).map((t) => t.id)
);

export function isValidHexColor(value: string | null | undefined): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

function getContrastForeground(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? '#09090b' : '#ffffff';
}

export function loadSavedTheme(): ThemeId {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (raw && VALID_THEME_IDS.has(raw)) {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_THEME_ID;
}

export function loadSavedCustomPrimary(): string | null {
  try {
    const raw = window.localStorage.getItem(CUSTOM_PRIMARY_STORAGE_KEY);
    if (isValidHexColor(raw)) {
      return raw.toLowerCase();
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function applyThemeToDocument(theme: ThemeId, customPrimary: string | null): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (DARK_THEME_IDS.has(theme)) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  if (isValidHexColor(customPrimary)) {
    const normalized = customPrimary.toLowerCase();
    const fg = getContrastForeground(normalized);
    root.style.setProperty('--color-primary', normalized);
    root.style.setProperty('--color-primary-content', fg);
    root.style.setProperty('--p', normalized);
    root.style.setProperty('--accent', normalized);
    root.style.setProperty('--accent-hover', `color-mix(in oklab, ${normalized} 85%, ${fg})`);
    root.style.setProperty('--accent-fg', fg);
  } else {
    root.style.removeProperty('--color-primary');
    root.style.removeProperty('--color-primary-content');
    root.style.removeProperty('--p');
    root.style.removeProperty('--accent');
    root.style.removeProperty('--accent-hover');
    root.style.removeProperty('--accent-fg');
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    if (isValidHexColor(customPrimary)) {
      window.localStorage.setItem(CUSTOM_PRIMARY_STORAGE_KEY, customPrimary.toLowerCase());
    } else {
      window.localStorage.removeItem(CUSTOM_PRIMARY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
