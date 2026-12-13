import { cloneElement, isValidElement, useState } from "react";
import {
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";

const ReusableTextField = ({
  placeholder,
  type,
  icon,
  iconPosition = "start",
  sx = {},
  variant = "outlined",
  width = "485px",
  multiline = false,
  slotProps: slotPropsProp = {},
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (showPassword ? "text" : "password") : type;

  const iconAdornment = icon ? (
    <InputAdornment
      position={iconPosition}
      sx={iconPosition === "start" ? { marginRight: 0 } : undefined}
    >
      {isValidElement(icon)
        ? cloneElement(icon, {
            fontSize: icon.props.fontSize ?? "small",
            sx: {
              color: "var(--palette-primary-blue)",
              ...icon.props.sx,
            },
          })
        : icon}
    </InputAdornment>
  ) : null;

  const passwordToggleAdornment = isPassword ? (
    <InputAdornment position="end">
      <IconButton
        type="button"
        aria-label={showPassword ? "Hide password" : "Show password"}
        onClick={() => setShowPassword((prev) => !prev)}
        onMouseDown={(event) => event.preventDefault()}
        edge="end"
        size="small"
        sx={{ color: "var(--palette-primary-blue)" }}
      >
        {showPassword ? (
          <VisibilityOffOutlinedIcon fontSize="small" />
        ) : (
          <VisibilityOutlinedIcon fontSize="small" />
        )}
      </IconButton>
    </InputAdornment>
  ) : null;

  const endAdornment =
    iconPosition === "end" && iconAdornment ? (
      <>
        {iconAdornment}
        {passwordToggleAdornment}
      </>
    ) : (
      passwordToggleAdornment
    );

  const inputSlotProps = {
    ...slotPropsProp.input,
    ...(iconPosition === "start" &&
      iconAdornment && { startAdornment: iconAdornment }),
    ...(endAdornment && { endAdornment }),
  };

  return (
    <TextField
      placeholder={placeholder}
      type={inputType}
      multiline={multiline}
      slotProps={{
        ...slotPropsProp,
        input: inputSlotProps,
      }}
      sx={{
        width,
        position: "relative",
        "& .MuiOutlinedInput-root": {
          ...(multiline
            ? {
                alignItems: "flex-start",
                padding: "4px",
                height: "auto",
              }
            : {}),
        },
        ...(multiline
          ? {}
          : {
              "& .MuiInputBase-input": {
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              },
            }),
        ...sx,
      }}
      {...props}
      variant={variant}
    />
  );
};

export default ReusableTextField;