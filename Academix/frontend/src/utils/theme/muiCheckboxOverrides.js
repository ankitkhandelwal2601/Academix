export const muiCheckboxOverrides = {
    MuiCheckbox: {
        styleOverrides: {
            root: {
                color: 'var(--color-border)',
                padding: 0,
                borderRadius: 'var(--radius-lg)',
                '& .MuiSvgIcon-root': {
                    fontSize: 24,
                    width: 24,
                    height: 24,
                },
                '&.Mui-checked': {
                    color: 'var(--palette-primary-blue)',
                },
                '&.MuiCheckbox-indeterminate': {
                    color: 'var(--palette-primary-blue)',
                },
                '&.Mui-disabled': {
                    color: 'var(--gray-400)',
                },
            },
        },
    },
}