// Design Tokens for ERP Platform
// Centralized design system to ensure consistency across all modules

export const designTokens = {
  // Color System using OKLCH for better color space
  colors: {
    // Primary brand colors
    primary: {
      50: 'oklch(0.97 0.013 264.32)',
      100: 'oklch(0.93 0.041 263.83)',
      200: 'oklch(0.86 0.083 263.06)',
      300: 'oklch(0.76 0.133 261.38)',
      400: 'oklch(0.64 0.184 259.12)',
      500: 'oklch(0.548 0.227 256.37)', // Primary brand color
      600: 'oklch(0.463 0.213 254.12)',
      700: 'oklch(0.388 0.185 252.23)',
      800: 'oklch(0.322 0.153 251.01)',
      900: 'oklch(0.269 0.125 250.34)',
      950: 'oklch(0.176 0.083 249.87)'
    },

    // Neutral colors
    neutral: {
      0: 'oklch(1 0 0)', // Pure white
      50: 'oklch(0.985 0.0045 258.32)',
      100: 'oklch(0.97 0 0)',
      200: 'oklch(0.922 0 0)',
      300: 'oklch(0.855 0 0)',
      400: 'oklch(0.708 0 0)',
      500: 'oklch(0.556 0 0)',
      600: 'oklch(0.439 0 0)',
      700: 'oklch(0.35 0 0)',
      800: 'oklch(0.269 0 0)',
      900: 'oklch(0.205 0 0)',
      950: 'oklch(0.145 0 0)',
      1000: 'oklch(0 0 0)' // Pure black
    },

    // Semantic colors
    semantic: {
      success: 'oklch(0.74 0.1438 149.33)',
      warning: 'oklch(0.77 0.1647 70.08)',
      error: 'oklch(0.64 0.2373 25.44)',
      info: 'oklch(0.646 0.222 41.116)'
    },

    // Module-specific colors
    modules: {
      accounting: {
        primary: 'oklch(0.6 0.118 184.704)',
        secondary: 'oklch(0.85 0.06 184.704)'
      },
      inventory: {
        primary: 'oklch(0.74 0.1438 149.33)',
        secondary: 'oklch(0.9 0.07 149.33)'
      },
      crm: {
        primary: 'oklch(0.77 0.1647 70.08)',
        secondary: 'oklch(0.92 0.08 70.08)'
      },
      hr: {
        primary: 'oklch(0.69 0.188 320.15)',
        secondary: 'oklch(0.88 0.09 320.15)'
      }
    }
  },

  // Typography system
  typography: {
    fontFamily: {
      sans: ['Nunito Sans', 'system-ui', 'sans-serif'],
      mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Consolas', 'monospace']
    },
    
    fontSize: {
      xs: ['0.75rem', { lineHeight: '1rem' }],    // 12px
      sm: ['0.875rem', { lineHeight: '1.25rem' }], // 14px
      base: ['1rem', { lineHeight: '1.5rem' }],    // 16px
      lg: ['1.125rem', { lineHeight: '1.75rem' }], // 18px
      xl: ['1.25rem', { lineHeight: '1.75rem' }],  // 20px
      '2xl': ['1.5rem', { lineHeight: '2rem' }],   // 24px
      '3xl': ['1.875rem', { lineHeight: '2.25rem' }], // 30px
      '4xl': ['2.25rem', { lineHeight: '2.5rem' }],   // 36px
      '5xl': ['3rem', { lineHeight: '1' }]           // 48px
    },

    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800'
    }
  },

  // Spacing system (8px grid)
  spacing: {
    px: '1px',
    0: '0',
    0.5: '0.125rem',  // 2px
    1: '0.25rem',     // 4px
    1.5: '0.375rem',  // 6px
    2: '0.5rem',      // 8px
    2.5: '0.625rem',  // 10px
    3: '0.75rem',     // 12px
    3.5: '0.875rem',  // 14px
    4: '1rem',        // 16px
    5: '1.25rem',     // 20px
    6: '1.5rem',      // 24px
    7: '1.75rem',     // 28px
    8: '2rem',        // 32px
    9: '2.25rem',     // 36px
    10: '2.5rem',     // 40px
    11: '2.75rem',    // 44px
    12: '3rem',       // 48px
    14: '3.5rem',     // 56px
    16: '4rem',       // 64px
    20: '5rem',       // 80px
    24: '6rem',       // 96px
    28: '7rem',       // 112px
    32: '8rem',       // 128px
    36: '9rem',       // 144px
    40: '10rem',      // 160px
    44: '11rem',      // 176px
    48: '12rem',      // 192px
    52: '13rem',      // 208px
    56: '14rem',      // 224px
    60: '15rem',      // 240px
    64: '16rem',      // 256px
    72: '18rem',      // 288px
    80: '20rem',      // 320px
    96: '24rem'       // 384px
  },

  // Border radius system
  borderRadius: {
    none: '0',
    sm: '0.125rem',   // 2px
    base: '0.25rem',  // 4px
    md: '0.375rem',   // 6px
    lg: '0.5rem',     // 8px
    xl: '0.75rem',    // 12px
    '2xl': '1rem',    // 16px
    '3xl': '1.5rem',  // 24px
    full: '9999px'
  },

  // Shadow system
  boxShadow: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    base: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)'
  },

  // Animation and transitions
  animation: {
    duration: {
      fast: '150ms',
      normal: '300ms',
      slow: '500ms'
    },
    easing: {
      linear: 'linear',
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out',
      spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    }
  },

  // Z-index system
  zIndex: {
    auto: 'auto',
    base: 0,
    docked: 10,
    dropdown: 1000,
    sticky: 1100,
    banner: 1200,
    overlay: 1300,
    modal: 1400,
    popover: 1500,
    skipLink: 1600,
    toast: 1700,
    tooltip: 1800
  },

  // Breakpoints for responsive design
  breakpoints: {
    xs: '320px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  },

  // Component tokens
  components: {
    button: {
      height: {
        sm: '2rem',      // 32px
        base: '2.5rem',  // 40px
        lg: '3rem'       // 48px
      },
      padding: {
        sm: '0.5rem 0.75rem',
        base: '0.625rem 1rem',
        lg: '0.75rem 1.25rem'
      },
      borderRadius: '0.375rem'
    },
    
    input: {
      height: {
        sm: '2rem',
        base: '2.5rem',
        lg: '3rem'
      },
      padding: {
        sm: '0.375rem 0.75rem',
        base: '0.5rem 0.875rem',
        lg: '0.625rem 1rem'
      },
      borderRadius: '0.375rem'
    },

    card: {
      padding: {
        sm: '1rem',
        base: '1.5rem',
        lg: '2rem'
      },
      borderRadius: '0.75rem',
      border: '1px solid oklch(0.922 0 0)'
    },

    modal: {
      maxWidth: {
        sm: '24rem',
        base: '32rem',
        lg: '48rem',
        xl: '64rem'
      },
      padding: '1.5rem',
      borderRadius: '0.75rem'
    }
  },

  // Grid system
  grid: {
    columns: 12,
    gutter: {
      sm: '1rem',
      base: '1.5rem',
      lg: '2rem'
    },
    container: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px'
    }
  }
};

// CSS Custom Properties Generator
export const generateCSSCustomProperties = () => {
  const cssProperties = {};

  // Generate color properties
  Object.entries(designTokens.colors.primary).forEach(([key, value]) => {
    cssProperties[`--color-primary-${key}`] = value;
  });

  Object.entries(designTokens.colors.neutral).forEach(([key, value]) => {
    cssProperties[`--color-neutral-${key}`] = value;
  });

  Object.entries(designTokens.colors.semantic).forEach(([key, value]) => {
    cssProperties[`--color-${key}`] = value;
  });

  // Generate spacing properties
  Object.entries(designTokens.spacing).forEach(([key, value]) => {
    cssProperties[`--spacing-${key}`] = value;
  });

  // Generate typography properties
  cssProperties['--font-family-sans'] = designTokens.typography.fontFamily.sans.join(', ');
  cssProperties['--font-family-mono'] = designTokens.typography.fontFamily.mono.join(', ');

  return cssProperties;
};

// Theme utilities
export const createTheme = (customTokens = {}) => {
  return {
    ...designTokens,
    ...customTokens,
    colors: {
      ...designTokens.colors,
      ...customTokens.colors
    }
  };
};

// Module theme generator
export const createModuleTheme = (moduleId, customizations = {}) => {
  const moduleColors = designTokens.colors.modules[moduleId] || designTokens.colors.primary;
  
  return createTheme({
    colors: {
      ...designTokens.colors,
      primary: {
        ...designTokens.colors.primary,
        500: moduleColors.primary,
        100: moduleColors.secondary
      }
    },
    ...customizations
  });
};

export default designTokens;