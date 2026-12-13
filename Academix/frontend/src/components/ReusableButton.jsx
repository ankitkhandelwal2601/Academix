import { Button } from "@mui/material";

const ReusableButton = ({
  text,
  size = "medium",
  variant = "contained",
  color,
  hoverColor,
  borderColor,
  border,
  borderRadius,
  startIcon,
  endIcon,
  loading = false,
  sx = {},
  ...props
}) => {

  const getVariantStyles = (variant) => {
    switch (variant) {
      case "contained":
        return {
          backgroundColor: color,
          "&:hover": {
            backgroundColor: color,
          },
        };
      case "outlined":
        return {
          color: color,
          borderColor: borderColor,
          "&:hover": {
            borderColor: borderColor,
          },
          "&.Mui-disabled": {
            color: color,
            borderColor: borderColor,
            opacity: 0.5,
            cursor: "not-allowed",
          },
        };
      case "text":
        return {
          color: color,
          "&:hover": {
            color: hoverColor || color,
            background: "transparent",
          },
        };
      default:
        return {};
    }
  };
  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      startIcon={startIcon}
      endIcon={endIcon}
      loading={loading}
      sx={[
        getVariantStyles(variant),
        border !== undefined && { border },
        ...(Array.isArray(sx) ? sx : [sx]),
        borderRadius !== undefined && { borderRadius },
      ]}
      {...props}
    >
      {text}
    </Button>
  );
};

export default ReusableButton;
