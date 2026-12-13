const outlinedInputStyles = {
    height: '42px',
    alignItems: 'center',
    backgroundColor: 'var(--color-white)',
    overflow: 'hidden',
    borderRadius: 'var(--radius-md)',
    paddingLeft: '14px',
    paddingRight: '6px',
    '& .MuiPickersOutlinedInput-notchedOutline': {
        border: 'var(--border-default)',
    },
    '&:hover:not(.Mui-disabled):not(.Mui-focused) .MuiPickersOutlinedInput-notchedOutline':
        {
            border: 'var(--border-default)',
            borderColor: 'var(--color-border-hover)',
        },
    '&.Mui-focused': {
        boxShadow: '0px 0px 0px 3px rgba(59, 130, 246, 0.25)',
    },
    '&.Mui-focused .MuiPickersOutlinedInput-notchedOutline': {
        border: 'var(--border-default)',
        borderWidth: '1px',
    },
};

const sectionTextStyles = {
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--font-size-md)',
    fontWeight: 'var(--font-weight-regular)',
    color: 'var(--color-black)',
};

export const muiPickersTextFieldOverrides = {
    MuiPickersTextField: {
        defaultProps: {
            size: 'small',
            variant: 'outlined',
        },
        styleOverrides: {
            root: {
                '& .MuiPickersOutlinedInput-root': outlinedInputStyles,
                '& .MuiPickersInputBase-sectionsContainer': {
                    padding: '0',
                    ...sectionTextStyles,
                },
                '& .MuiPickersInputBase-sectionContent': sectionTextStyles,
            },
        },
    },
    MuiPickersOutlinedInput: {
        styleOverrides: {
            root: outlinedInputStyles,
            sectionsContainer: {
                padding: '0',
            },
        },
    },
};