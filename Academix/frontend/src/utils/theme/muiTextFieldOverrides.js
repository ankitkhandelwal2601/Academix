export const muiTextFieldOverrides = {
    MuiTextField: {
        styleOverrides: {
            root: {
                '& .MuiOutlinedInput-root': {
                    height: '42px',
                    alignItems: 'center',
                    backgroundColor: 'var(--color-white)',
                    overflow: 'hidden',
                    borderRadius: 'var(--radius-md)',
                    '& fieldset': {
                        border: 'var(--border-default)',
                    },
                    '&:hover:not(.Mui-disabled):not(.Mui-focused) fieldset': {
                        border: 'var(--border-default)',
                        borderColor: 'var(--color-border-hover)',
                    },
                    '&.Mui-focused': {
                        boxShadow: '0px 0px 0px 3px rgba(59, 130, 246, 0.25)',
                    },
                    '&.Mui-focused fieldset': {
                        border: 'var(--border-default)',
                    },
                    '& .MuiInputBase-input': {
                        padding: '12px 14px',
                        fontFamily: 'var(--font-sans)',
                        fontSize: 'var(--font-size-md)',
                        fontWeight: 'var(--font-weight-regular)',
                        color: 'var(--color-black)',
                        '::placeholder': {
                            color: 'var(--color-text-placeholder)',
                        },
                        '&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus, &:-webkit-autofill:active':
                            {
                                WebkitBoxShadow: '0 0 0 100px var(--color-white) inset',
                                WebkitTextFillColor: 'var(--color-black)',
                                caretColor: 'var(--color-black)',
                                transition: 'background-color 5000s ease-in-out 0s',
                            },
                    },
                },
            },
        },
    },
}