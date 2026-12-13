import { cloneElement, isValidElement } from "react";
import {
  Box,
  InputAdornment,
  ListSubheader,
  MenuItem,
  TextField,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

const DropdownSelectIcon = ({ className, ownerState }) => {
  const isOpen =
    ownerState?.open === true || className?.includes("iconOpen");
  const Icon = isOpen ? KeyboardArrowUpIcon : KeyboardArrowDownIcon;

  return <Icon className={className} fontSize="small" />;
};

const ReusableDropdown = ({
  options = [],
  groups,
  width = "485px",
  value = "",
  onChange = () => {},
  menuHeight = 320,
  placeholder = "Select an option",
  icon,
  sx = {},
  variant = "outlined",
  slotProps: slotPropsProp = {},
  ...restProps
}) => {
  const resolvedOptions = groups?.length
    ? groups.flatMap((group) => group.options ?? [])
    : options;
  const startAdornment = icon ? (
    <InputAdornment position="start" sx={{ marginRight: 0 }}>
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

  return (
    <TextField
      select
      value={value}
      onChange={onChange}
      variant={variant}
      slotProps={{
        ...slotPropsProp,
        input: {
          ...slotPropsProp.input,
          ...(startAdornment && { startAdornment }),
        },
        select: {
          displayEmpty: true,
          IconComponent: DropdownSelectIcon,
          MenuProps: {
            PaperProps: {
              sx: {
                maxHeight: menuHeight,
                overflow: "auto",
              },
            },
          },
          renderValue: (selected) => {
            if (selected === "" || selected === undefined) {
              return (
                <Box
                  component="span"
                  sx={{ color: "var(--color-text-placeholder)" }}
                >
                  {placeholder}
                </Box>
              );
            }
            const label =
              resolvedOptions.find((option) => option.value === selected)
                ?.label ?? selected;
            return label;
          },
          ...slotPropsProp.select,
        },
      }}
      sx={{
        width,
        position: "relative",
        ...sx,
      }}
      {...restProps}
    >
      {groups?.length
        ? groups.flatMap((group) => [
            <ListSubheader
              key={`group-${group.group}`}
              sx={{
                fontSize: "var(--font-size-sm)",
                fontWeight: 600,
                color: "var(--palette-secondary-dark)",
                lineHeight: 2,
              }}
            >
              {group.group}
            </ListSubheader>,
            ...(group.options ?? []).map((option) => (
              <MenuItem
                key={option.value}
                value={option.value}
                sx={{ pl: 3, fontSize: "var(--font-size-sm)" }}
              >
                {option.label}
              </MenuItem>
            )),
          ])
        : options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
    </TextField>
  );
};

export default ReusableDropdown;