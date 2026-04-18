# Design Brief

## Theme
Dark mode (deep space black background) with neon cyberpunk accents — premium Web3 × Apple × Cyberpunk aesthetic.

## Visual Direction
Futuristic luxury: glassmorphic cards with soft blur, high-chroma neon accents (purple, cyan), refined micro-interactions. Bold maximalism with Apple-like execution. Every surface has intentional depth.

## Palette (Dark Mode)

| Token | L | C | H | Usage |
|-------|---|---|---|-------|
| background | 0.08 | 0 | 0 | Near-black canvas |
| foreground | 0.95 | 0 | 0 | Text/foreground elements |
| card | 0.15 | 0.02 | 280 | Glassmorphic card base (purple-tint) |
| primary | 0.65 | 0.25 | 280 | Neon purple CTA buttons, accents |
| secondary | 0.65 | 0.22 | 255 | Alternative accent (neon blue) |
| accent | 0.68 | 0.28 | 180 | Cyan neon glow, highlights, active states |
| muted | 0.25 | 0.02 | 280 | Subtle backgrounds, inactive states |
| border | 0.25 | 0.04 | 280 | Card borders with purple tint |
| destructive | 0.65 | 0.25 | 25 | Error/warning red |

## Typography

| Tier | Font | Size | Weight | Usage |
|------|------|------|--------|-------|
| Display | Space Grotesk | 32–40px | 700 | Headlines, balance amount |
| Body | General Sans | 14–16px | 400–600 | Body text, labels, nav |
| Mono | JetBrains Mono | 12–14px | 400–600 | Wallet addresses, transaction IDs |

## Component Patterns

- **Buttons**: `button-glow` class — neon purple/cyan with 0.3s hover lift, shadow glow on hover
- **Cards**: `.glass` class — semi-transparent bg with backdrop blur, subtle border glow
- **Sidebar**: 12% dark background, active item: bright cyan/purple with glowing indicator, smooth 0.3s transitions
- **Interactive**: Every clickable element has ripple effect or scale feedback (active:scale-95)
- **Icons**: Lucide icons with subtle glow effect via drop-shadow

## Structural Zones

| Zone | Background | Border | Treatment |
|------|------------|--------|-----------|
| Sidebar | `bg-sidebar` | `border-sidebar-border` | Minimal, clean edges |
| Header | `bg-card/30 backdrop-blur` | Subtle accent glow | Glass aesthetic |
| Main Content | `bg-background` | None | Pure canvas |
| Cards | `.glass` class | `neon-border` | High contrast glowing edges |
| Footer | `bg-muted/10` | `border-t border-border` | Soft, recessed |

## Motion & Animation

- **Page transitions**: Fade + slide-in (0.4s ease-out) via Framer Motion
- **Element entry**: `.float-in` (0.5s ease-out) for cards, transaction items
- **Micro-interactions**: Button hover lift (-4px), scale feedback on click
- **Continuous**: Subtle `float` animation (3s cycle) on accent elements, shimmer on skeleton loading
- **Active state glow**: Icon + text in sidebar highlight get cyan/purple drop-shadow

## Signature Details

- **Glassmorphism depth**: Cards use 30% opacity with backdrop blur instead of opaque surfaces — creates premium layered feel
- **Neon accents sparingly**: Purple (primary actions) + Cyan (active/highlight) only — high chroma, never diluted
- **Wallet card ripple**: Instead of QR code, animated ripple effect on tap-to-copy interaction
- **Sidebar glow**: Active tab has persistent glowing border indicator + text glow
- **No harsh shadows**: All shadows use accent color at reduced opacity for cohesion

## Constraints

- NO template-like defaults (blue CTA, plain white cards, system fonts)
- NO aggressive color gradients on text (only subtle accents)
- NO bouncy animations (use cubic-bezier for professional feel)
- NO QR code clichés (use custom animated wallet card instead)
- Rounded corners: 16px default, 12px for smaller UI elements
