export const muiSelectOverrides = {
    MuiSelect: {
        styleOverrides: {
            select: {
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
            },
            icon: {
                color: 'var(--palette-primary-blue)',
                transition: 'none',
                transform: 'none',
                '&.MuiSelect-iconOpen': {
                    transform: 'none',
                },
                '& path': {
                    fill: 'currentColor',
                },
            },
        },
    },
}