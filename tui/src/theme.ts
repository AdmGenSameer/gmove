/**
 * Obsidian & Champagne — Luxury Studio Console Palette
 * Inspired by high-craft mastering hardware and Tokyo Night / Rosé Pine restraint.
 * Warm Champagne accent over deep zinc chrome, with glacial blue for live motion
 * and muted semantic tones reserved strictly for meaning.
 */
export const theme = {
  // Surfaces (subtle elevation bands for dark terminals)
  surfaceActive: '#1E2233',   // Active list row highlight
  surfacePill: '#262938',     // Keycap chips & subtle badges
  surfaceWarn: '#2E2326',     // Soft rose tint for destructive banners
  surfaceBrand: '#252333',    // Subtle header brand chip

  // Typography / Ink
  inkStrong: '#F8FAFC',       // Headings & focused item
  ink: '#E2E8F0',             // Primary readable text
  muted: '#94A3B8',           // Secondary metadata
  dim: '#5C6378',             // Tertiary labels & tracks

  // Chrome / Borders
  border: '#32364A',          // Calm hairline border
  borderMuted: '#242736',     // Inner dividers
  borderActive: '#E5C07B',    // Focused Champagne Gold border

  // Brand & Primary Accent
  gold: '#E5C07B',            // Champagne Gold — primary accent
  goldSoft: '#D1A960',        // Muted gold for secondary emphasis

  // Motion & Semantic Status
  sky: '#7AA2F7',             // Glacial Blue — active transfer / cursor indicator
  emerald: '#6EE7B7',         // Soft Mint — verified / safe / space freed
  amber: '#F6C177',           // Honey Ochre — verifying / caution / hardlinks
  coral: '#EB6F92',           // Velvet Rose — destructive / error
} as const;
