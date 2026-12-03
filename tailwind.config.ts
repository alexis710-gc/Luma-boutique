import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  theme: { extend: {
    colors: { boutique: { ink: '#302b2a', rose: '#bd8c87', blush: '#f6efed', sand: '#f7f5f2', muted: '#817a77' } },
    fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui'], display: ['Georgia', 'serif'] },
  } },
}
