export const muiButtonOverrides = {
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: '1.25rem',
        textTransform: 'none',
        boxShadow: 'none',
        fontSize: 'var(--font-size-sm)',
        fontStyle: 'normal',
        lineHeight: 'normal',
        fontWeight: 'var(--font-weight-regular)',
      },
      contained: {
        backgroundColor: 'var(--color-button-primary)',
        color: 'var(--color-white)',
        '&:hover': {
          backgroundColor: 'var(--color-button-hover)',
          boxShadow: 'none',
        },
      },
      outlined: {
        backgroundColor: 'var(--color-white)',
        color: 'var(--color-button-primary)',
        border: '1px solid var(--color-button-primary)',
        '&:hover': {
          color: 'var(--color-button-hover)',
          border: '1px solid var(--color-button-hover)',
        },
      },
      text: {
        backgroundColor: 'transparent',
        color: 'var(--color-button-primary)',
        '&:hover': {
          color: 'var(--color-button-hover)',
        },
      },
      sizeSmall: {
        padding: '0.5rem 1rem',
        height: '2.25rem',
      },
      sizeMedium: {
        padding: '0.625rem 1rem',
        height: '2.5rem',
      },
      sizeLarge: {
        padding: '0.75rem 1rem',
        height: '2.75rem',
      },
    },
  },
}