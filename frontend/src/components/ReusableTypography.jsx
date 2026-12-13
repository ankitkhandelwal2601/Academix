import { Typography } from "@mui/material";

const VARIANTS = {
    h1: 'h1',
    // h4: 'h4',
    // h5: 'h5',
    // subtitle: 'subtitle',
    caption: 'caption',
    body: 'body',
    // fs12: 'fs12',
    // fs13: 'fs13',
    // fs14: 'fs14',
    // fs14_text: 'fs14_text',
    // fs16: 'fs16',
    // fs18: 'fs18',
    // fs20: 'fs20',
};

const WEIGHTS = {
    light: 'var(--font-weight-light)',
    regular: 'var(--font-weight-regular)',
    medium: 'var(--font-weight-medium)',
    semibold: 'var(--font-weight-semibold)',
    bold: 'var(--font-weight-bold)',
    extrabold: 'var(--font-weight-extrabold)',
};

const COLORS = {
    black: 'var(--color-black)',
    white: 'var(--color-white)',
    primaryDark: 'var(--color-text-primary)',
    secondaryDark: 'var(--color-text-secondary)',
    primaryBlue: 'var(--palette-primary-blue)',
    tertiaryBlue: 'var(--color-text-tertiary)',
    placeholder: 'var(--color-text-placeholder)',
};

const FONTFAMILY = {
    sans: 'var(--font-sans)',
    heading: 'var(--font-heading)',
}

const ReusableTypography = ({ variant = "body", fontWeight, color = "black", hoverColor, fontFamily, gradient, required = false, children, sx, ...rest }) => {

    const resolvedVariant = VARIANTS[variant];
    const resolvedWeight = WEIGHTS[fontWeight];
    const resolvedColor = COLORS[color];
    const resolvedHoverColor = hoverColor ? COLORS[hoverColor] : undefined
    const resolvedFontfamily = FONTFAMILY[fontFamily];

    return (
        <Typography
            variant={resolvedVariant}
            sx={{
                fontWeight: resolvedWeight,
                fontFamily: resolvedFontfamily,
                ...(gradient
                    ? {
                        background: gradient,
                        WebkitBackgroundClip: "text",
                        backgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                    }
                    : {
                        color: resolvedColor,
                    }
                ),
                ...(resolvedHoverColor && { '&:hover': { color: resolvedHoverColor } }),
                ...sx,
            }}
            {...rest}
        >
            {children}
            {required && <span style={{ color: 'red' }}> *</span>}
        </Typography >
    );
}

export default ReusableTypography;