// Bead colors. Each has a short code (shown on the board's little screen,
// like a real bead kit), a friendly name and a hex color.
export const BEADS = [
  // H: neutrals
  { code: 'H1', name: 'Clear',        hex: '#E8EEF2', clear: true },
  { code: 'H2', name: 'White',        hex: '#F6F6F1' },
  { code: 'H3', name: 'Light Gray',   hex: '#C9CCCF' },
  { code: 'H4', name: 'Gray',         hex: '#8E9399' },
  { code: 'H5', name: 'Dark Gray',    hex: '#55595E' },
  { code: 'H7', name: 'Black',        hex: '#1F1F22' },
  // A: reds & oranges
  { code: 'A1', name: 'Cherry Red',   hex: '#C8202E' },
  { code: 'A2', name: 'Red',          hex: '#E23B3B' },
  { code: 'A3', name: 'Dark Red',     hex: '#8A1E26' },
  { code: 'A5', name: 'Orange',       hex: '#F2792B' },
  { code: 'A6', name: 'Light Orange', hex: '#F8A65A' },
  { code: 'A8', name: 'Coral',        hex: '#F46E63' },
  { code: 'A19', name: 'Salmon',      hex: '#F49A8C' },
  // B: yellows
  { code: 'B1', name: 'Yellow',       hex: '#F7D23A' },
  { code: 'B2', name: 'Lemon',        hex: '#F9E56E' },
  { code: 'B3', name: 'Cream',        hex: '#F6EBC0' },
  { code: 'B5', name: 'Gold',         hex: '#E0A72A' },
  // C: greens
  { code: 'C1', name: 'Green',        hex: '#3BA84A' },
  { code: 'C2', name: 'Dark Green',   hex: '#1F6B35' },
  { code: 'C3', name: 'Light Green',  hex: '#8BD06A' },
  { code: 'C4', name: 'Lime',         hex: '#BEDD3A' },
  { code: 'C5', name: 'Mint',         hex: '#A8E6C8' },
  { code: 'C22', name: 'Teal',        hex: '#2BA6A0' },
  { code: 'C7', name: 'Olive',        hex: '#7C8A33' },
  // D: blues
  { code: 'D1', name: 'Blue',         hex: '#2F6FD6' },
  { code: 'D2', name: 'Dark Blue',    hex: '#1E3A8A' },
  { code: 'D3', name: 'Sky Blue',     hex: '#6EB6F0' },
  { code: 'D4', name: 'Baby Blue',    hex: '#B5D9F5' },
  { code: 'D5', name: 'Turquoise',    hex: '#33C3D9' },
  { code: 'D6', name: 'Periwinkle',   hex: '#8E9BE6' },
  // E: purples & pinks
  { code: 'E1', name: 'Purple',       hex: '#7B44B8' },
  { code: 'E2', name: 'Lavender',     hex: '#C3A6E8' },
  { code: 'E3', name: 'Plum',         hex: '#5A2A6E' },
  { code: 'E5', name: 'Magenta',      hex: '#D6338A' },
  { code: 'E6', name: 'Hot Pink',     hex: '#F25AA6' },
  { code: 'E14', name: 'Pink',        hex: '#F7A1C4' },
  { code: 'E15', name: 'Light Pink',  hex: '#FAD0DF' },
  // F: browns & skin tones
  { code: 'F1', name: 'Brown',        hex: '#7A4A2A' },
  { code: 'F2', name: 'Dark Brown',   hex: '#4A2C1A' },
  { code: 'F3', name: 'Tan',          hex: '#C99A6B' },
  { code: 'F4', name: 'Light Tan',    hex: '#E3C29B' },
  { code: 'F5', name: 'Peach',        hex: '#F6CBA6' },
  { code: 'F6', name: 'Caramel',      hex: '#B8743E' },
  { code: 'F7', name: 'Rosy Beige',   hex: '#E8B4A0' },
];

export const BEAD = Object.fromEntries(BEADS.map(b => [b.code, b]));
