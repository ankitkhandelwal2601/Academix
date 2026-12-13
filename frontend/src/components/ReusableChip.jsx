import { Chip, Box } from "@mui/material";
import { useChipStatusColors } from "@/hooks/useChipStatusColors";

const ReusableChip = ({
  label,
  icon = false,
  border = false,
  height = 28,
  sx = {},
}) => {
  const colors = useChipStatusColors(label);

  const chipLabel = icon ? (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        lineHeight: 1,
      }}
    >
      <Box
        component="span"
        sx={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: colors.color,
          flexShrink: 0,
        }}
      />
      <Box component="span">{label}</Box>
    </Box>
  ) : (
    label
  );

  return (
    <Chip
      label={chipLabel}
      sx={{
        background: colors.backgroundColor,
        color: colors.color,
        border: border ? `1px solid ${colors.color}` : "none",
        borderRadius: "var(--radius-3xl)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        ...(height && { height }),
        "& .MuiChip-label": {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 1.5,
          py: 0,
        },
        ...sx,
      }}
    />
  );
};

export default ReusableChip;