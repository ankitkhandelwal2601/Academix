import { cloneElement, isValidElement } from "react";
import {
  Box,
  Checkbox,
  InputAdornment,
  ListItemText,
  ListSubheader,
  MenuItem,
  TextField,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

const SELECT_ALL_MENU_VALUE = "__multiselect_select_all__";

const MultiSelectIcon = ({ className, ownerState }) => {
  const isOpen =
    ownerState?.open === true || className?.includes("iconOpen");
  const Icon = isOpen ? KeyboardArrowUpIcon : KeyboardArrowDownIcon;

  return <Icon className={className} fontSize="small" />;
};

const ResuableMutliSelect = ({
  options = [],
  groups,
  width = "485px",
  value = [],
  onChange = () => {},
  menuHeight = 320,
  placeholder = "Select options",
  icon,
  sx = {},
  variant = "outlined",
  slotProps: slotPropsProp = {},
  showSelectAllControls = true,
  ...restProps
}) => {
  const resolvedOptions = groups?.length
    ? groups.flatMap((group) => group.options ?? [])
    : options;
  const selectedValues = Array.isArray(value) ? value : [];
  const allOptionValues = resolvedOptions.map((option) => option.value);
  const allSelected =
    allOptionValues.length > 0 &&
    allOptionValues.every((item) => selectedValues.includes(item));
  const someSelected =
    selectedValues.length > 0 && !allSelected;

  const emitValueChange = (nextValue) => {
    onChange({
      target: {
        name: restProps.name,
        value: nextValue,
      },
    });
  };

  const menuMaxHeight =
    typeof menuHeight === "number" ? `${menuHeight}px` : menuHeight;
  const selectSlotProps = slotPropsProp.select ?? {};
  const mergedMenuProps = {
    ...selectSlotProps.MenuProps,
    slotProps: {
      ...selectSlotProps.MenuProps?.slotProps,
      paper: {
        ...selectSlotProps.MenuProps?.slotProps?.paper,
        sx: {
          overflow: "hidden",
          ...selectSlotProps.MenuProps?.slotProps?.paper?.sx,
        },
      },
      list: {
        ...selectSlotProps.MenuProps?.slotProps?.list,
        sx: {
          maxHeight: menuMaxHeight,
          overflowY: "auto",
          overflowX: "hidden",
          py: 0.5,
          px: 0.25,
          ...selectSlotProps.MenuProps?.slotProps?.list?.sx,
        },
      },
    },
  };

  const handleChange = (event) => {
    const next = event.target.value;
    if (Array.isArray(next) && next.includes(SELECT_ALL_MENU_VALUE)) {
      emitValueChange(allSelected ? [] : allOptionValues);
      return;
    }
    onChange(event);
  };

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

  const optionItemSx = {
    pl: groups?.length ? 3 : 2,
    pr: 1.5,
    py: 1,
    my: 0.25,
    mx: 0.25,
    minHeight: "auto",
  };

  const renderSelectAllOption = () => (
    <MenuItem
      key="multiselect-select-all"
      value={SELECT_ALL_MENU_VALUE}
      onMouseDown={(event) => event.preventDefault()}
      sx={optionItemSx}
    >
      <Checkbox
        size="small"
        checked={allSelected}
        indeterminate={someSelected}
        tabIndex={-1}
        disableRipple
        sx={{ py: 0, mr: 1, color: "var(--palette-primary-blue)" }}
      />
      <ListItemText
        primary={allSelected ? "Deselect all" : "Select all"}
        slotProps={{
          primary: {
            sx: { fontSize: "var(--font-size-sm)" },
          },
        }}
      />
    </MenuItem>
  );

  const renderOption = (option) => (
    <MenuItem
      key={option.value}
      value={option.value}
      sx={optionItemSx}
    >
      <Checkbox
        size="small"
        checked={selectedValues.includes(option.value)}
        sx={{ py: 0, mr: 1, color: "var(--palette-primary-blue)" }}
      />
      <ListItemText
        primary={option.label}
        slotProps={{
          primary: {
            sx: { fontSize: "var(--font-size-sm)" },
          },
        }}
      />
    </MenuItem>
  );

  return (
    <TextField
      select
      value={selectedValues}
      onChange={handleChange}
      variant={variant}
      slotProps={{
        ...slotPropsProp,
        input: {
          ...slotPropsProp.input,
          ...(startAdornment && { startAdornment }),
        },
        select: {
          ...selectSlotProps,
          multiple: true,
          displayEmpty: true,
          IconComponent: MultiSelectIcon,
          MenuProps: mergedMenuProps,
          renderValue: (selected) => {
            const values = Array.isArray(selected) ? selected : [];
            if (values.length === 0) {
              return (
                <Box
                  component="span"
                  sx={{ color: "var(--color-text-placeholder)" }}
                >
                  {placeholder}
                </Box>
              );
            }
            const labels = values
              .filter((item) => item !== SELECT_ALL_MENU_VALUE)
              .map(
                (item) =>
                  resolvedOptions.find((option) => option.value === item)
                    ?.label ?? item,
              )
              .filter(Boolean);
            return labels.join(", ");
          },
        },
      }}
      sx={{
        width,
        position: "relative",
        ...sx,
      }}
      {...restProps}
    >
      {showSelectAllControls && resolvedOptions.length > 0
        ? renderSelectAllOption()
        : null}
      {groups?.length
        ? groups.flatMap((group) => [
            <ListSubheader
              key={`group-${group.group}`}
              disableSticky
              sx={{
                fontSize: "var(--font-size-sm)",
                fontWeight: 600,
                color: "var(--palette-secondary-dark)",
                lineHeight: 2,
              }}
            >
              {group.group}
            </ListSubheader>,
            ...(group.options ?? []).map((option) => renderOption(option)),
          ])
        : options.map((option) => renderOption(option))}
    </TextField>
  );
};

export default ResuableMutliSelect;