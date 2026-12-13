import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

const toDayjs = (value) => {
  if (!value) {
    return null;
  }
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed : null;
};

const ReusableDatePicker = ({
  name,
  value = "",
  onChange = () => {},
  width = "485px",
  placeholder = "Select date",
  format = "DD/MM/YYYY",
  minDate,
  maxDate,
  disabled = false,
  error = false,
  helperText,
  sx = {},
  slotProps: slotPropsProp = {},
  ...restProps
}) => {
  const textFieldSlotProps = slotPropsProp.textField ?? {};

  const handleChange = (nextValue) => {
    onChange({
      target: {
        name,
        value:
          nextValue && nextValue.isValid() ? nextValue.format("YYYY-MM-DD") : "",
      },
    });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker
        value={toDayjs(value)}
        onChange={handleChange}
        disabled={disabled}
        format={format}
        minDate={toDayjs(minDate) ?? undefined}
        maxDate={toDayjs(maxDate) ?? undefined}
        slotProps={{
          ...slotPropsProp,
          textField: {
            ...textFieldSlotProps,
            ...restProps,
            name,
            placeholder,
            error,
            helperText,
            fullWidth: true,
            size: "small",
            variant: "outlined",
            sx: {
              width,
              position: "relative",
              ...textFieldSlotProps.sx,
            },
          },
          openPickerButton: {
            ...slotPropsProp.openPickerButton,
            size: "small",
            sx: {
              color: "var(--palette-primary-blue)",
              p: "6px",
              ...slotPropsProp.openPickerButton?.sx,
            },
          },
        }}
        sx={{
          width,
          display: "block",
          ...sx,
        }}
      />
    </LocalizationProvider>
  );
};

export default ReusableDatePicker;