export const muiSwitchNestedStyles = {
  "& .MuiSwitch-switchBase": {
    padding: "3px",
    "&.Mui-checked": {
      transform: "translateX(18px)",
      color: "var(--color-white)",
      "& + .MuiSwitch-track": {
        backgroundColor: "var(--palette-primary-blue)",
        opacity: 1,
      },
    },
    "&.Mui-disabled + .MuiSwitch-track": {
      opacity: 0.4,
    },
  },
  "& .MuiSwitch-thumb": {
    width: 20,
    height: 20,
    boxShadow: "none",
  },
  "& .MuiSwitch-track": {
    borderRadius: 13,
    backgroundColor: "var(--palette-primary-blue-30)",
    opacity: 1,
  },
};

export const reusableSwitchSx = {
  width: 44,
  height: 26,
  padding: 0,
  ...muiSwitchNestedStyles,
};

export const muiSwitchOverrides = {
  MuiSwitch: {
    styleOverrides: {
      root: {
        ...reusableSwitchSx,
      },
    },
  },
};