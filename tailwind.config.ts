import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  theme: { extend: {
    colors: { boutique: { ink: '#364A3A', sage: '#789078', 'sage-dark': '#566B57', rose: '#E8B8C8', 'rose-deep': '#A15D75', blush: '#F5E5EB', sand: '#F1EFE6', pearl: '#FFFEFA', muted: '#6F766E' } },
    fontFamily: { sans: ['DM Sans', 'Avenir Next', 'Avenir', 'ui-sans-serif', 'system-ui'], display: ['Cormorant Garamond', 'Bodoni 72', 'Didot', 'Georgia', 'serif'] },
  } },
}
