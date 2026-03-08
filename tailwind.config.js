/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
  "./pages/**/*.{js,ts,jsx,tsx,mdx}",
  "./components/**/*.{js,ts,jsx,tsx,mdx}",
  "./app/**/*.{js,ts,jsx,tsx,mdx}",
],
	theme: {
		extend: {
			borderRadius: {
				xl: '2rem',
				lg: '1.25rem',
				md: '0.75rem',
				sm: '0.5rem',
				xs: '0.25rem',
			},
			fontFamily: {
				sans: [
					'Lato',
					'ui-sans-serif',
					'system-ui',
					'sans-serif',
				],
				heading: [
					'Playfair Display',
					'ui-serif',
					'serif',
				],
			},
			colors: {
				// Luxury palette: deep, rich, and elegant
				brand: {
					gold: '#C8B560',
					platinum: '#E5E4E2',
					onyx: '#353535',
					ivory: '#F8F7F3',
					emerald: '#2E5E4E',
					ruby: '#B03A2E',
					sapphire: '#274690',
				},
				background: '#F8F7F3',
				foreground: '#353535',
				primary: {
					DEFAULT: '#C8B560', // gold
					dark: '#A89A4A',
					light: '#F3EAC2',
					foreground: '#353535',
				},
				secondary: {
					DEFAULT: '#353535', // onyx
					light: '#5A5A5A',
					dark: '#1A1A1A',
					foreground: '#F8F7F3',
				},
				accent: {
					emerald: '#2E5E4E',
					ruby: '#B03A2E',
					sapphire: '#274690',
				},
				muted: {
					DEFAULT: '#E5E4E2',
					foreground: '#353535',
				},
				border: '#E5E4E2',
				input: '#F3EAC2',
				ring: '#C8B560',
				card: {
					DEFAULT: '#FFFFFF',
					foreground: '#353535',
				},
				popover: {
					DEFAULT: '#FFFFFF',
					foreground: '#353535',
				},
				destructive: {
					DEFAULT: '#B03A2E',
					foreground: '#FFFFFF',
				},
				success: '#2E5E4E',
				warning: '#C8B560',
				error: '#B03A2E',
			},
			fontFamily: {
				sans: [
					'"DM Sans"',
					'"Inter"',
					'ui-sans-serif',
					'system-ui',
					'sans-serif',
				],
				serif: [
					'"Playfair Display"',
					'ui-serif',
					'Georgia',
					'serif',
				],
				display: [
					'"Cormorant Garamond"',
					'serif',
				],
			},
			fontSize: {
				xs: ['0.75rem', { lineHeight: '1.5' }],
				sm: ['0.875rem', { lineHeight: '1.6' }],
				base: ['1rem', { lineHeight: '1.7' }],
				lg: ['1.25rem', { lineHeight: '1.8' }],
				xl: ['1.5rem', { lineHeight: '1.2' }],
				'2xl': ['2rem', { lineHeight: '1.1' }],
				'3xl': ['2.5rem', { lineHeight: '1.1' }],
				'4xl': ['3rem', { lineHeight: '1.1' }],
				'5xl': ['4rem', { lineHeight: '1.1' }],
				'display': ['5rem', { lineHeight: '1.05', letterSpacing: '-0.04em' }],
			},
			boxShadow: {
				luxury: '0 4px 32px 0 rgba(200, 181, 96, 0.10), 0 1.5px 6px 0 rgba(53, 53, 53, 0.08)',
				card: '0 2px 16px 0 rgba(53, 53, 53, 0.08)',
				gold: '0 2px 8px 0 rgba(200, 181, 96, 0.15)',
			},
			spacing: {
				18: '4.5rem',
				22: '5.5rem',
				30: '7.5rem',
				36: '9rem',
				44: '11rem',
				52: '13rem',
				60: '15rem',
			},
			transitionTimingFunction: {
				luxury: 'cubic-bezier(0.77, 0, 0.175, 1)',
			},
			transitionDuration: {
				400: '400ms',
				600: '600ms',
			},
			letterSpacing: {
				tightest: '-.075em',
				wider: '.075em',
			},
			opacity: {
				85: '0.85',
				90: '0.90',
			},
			zIndex: {
				60: '60',
				70: '70',
				80: '80',
				90: '90',
				100: '100',
			},
		},
	},
  plugins: [require("tailwindcss-animate")],
}

