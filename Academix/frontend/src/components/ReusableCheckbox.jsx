import { Checkbox, FormControlLabel } from "@mui/material";
import ReusableTypography from "@components/ReusableTypography";

const ReusableCheckbox = ({
  label,
  labelVariant = "body",
  labelColor = "primaryBlue",
  labelFontWeight,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  name,
  value,
  size = "medium",
  checkboxSize = 24,
  sx = {},
  labelSx = {},
  slotProps: slotPropsProp = {},
  ...props
}) => {
  const control = (
    <Checkbox
      checked={checked}
      defaultChecked={defaultChecked}
      onChange={onChange}
      disabled={disabled}
      name={name}
      value={value}
      size={size}
      disableRipple
      slotProps={slotPropsProp}
      sx={{
        "& .MuiSvgIcon-root": {
          fontSize: checkboxSize,
          width: checkboxSize,
          height: checkboxSize,
        },
        ...sx,
      }}
      {...props}
    />
  );

  const resolvedLabel =
    label !== undefined && label !== null
      ? typeof label === "string"
        ? (
            <ReusableTypography
              variant={labelVariant}
              color={labelColor}
              fontWeight={labelFontWeight}
              component="span"
            >
              {label}
            </ReusableTypography>
          )
        : label
      : null;

  if (resolvedLabel !== null) {
    return (
      <FormControlLabel
        control={control}
        label={resolvedLabel}
        disabled={disabled}
        sx={{
          marginLeft: 0,
          marginRight: 0,
          gap: "var(--space-2)",
          alignItems: "center",
          ...labelSx,
        }}
      />
    );
  }

  return control;
};

export default ReusableCheckbox;