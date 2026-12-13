export const muiMenuOverrides = {
    MuiMenu: {
        styleOverrides: {
            paper: {
                marginTop: '4px',
                padding: '0px 4px 4px 4px',
                borderRadius: 'var(--radius-md)',
                boxShadow:
                    '0px 0px 1px 0px rgba(0, 0, 0, 0.40), 0px 8px 24px -6px rgba(0, 0, 0, 0.16)',
            },
        },
    },
    MuiMenuItem: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-white)',
                padding: '0.25rem 0.5rem',
                fontSize: 'var(--font-size-md)',
                '&.Mui-selected': {
                    backgroundColor: 'var(--color-primary-subtle)',
                },
                '&.Mui-selected:hover': {
                    backgroundColor: 'var(--color-border-subtle) !important',
                },
                '&:hover': {
                    backgroundColor: 'var(--color-border-subtle)',
                },
                '&.Mui-focusVisible': {
                    backgroundColor: 'var(--color-primary-subtle) !important',
                },
            },
        },
    },
}