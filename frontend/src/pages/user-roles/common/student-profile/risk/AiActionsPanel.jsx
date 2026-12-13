import { useEffect, useState } from "react";
import {
  Box,
  Checkbox,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  Stack,
} from "@mui/material";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";

import { ReusableTypography } from "@components";

import { actionStatusBadge, riskTierLabel } from "./contributingFactorPresentation";

const TONE_STYLES = {
  success: {
    color: "var(--color-success)",
    bg: "var(--color-success-subtle)",
  },
  warning: {
    color: "var(--color-warning)",
    bg: "var(--color-warning-subtle)",
  },
  error: {
    color: "var(--color-error)",
    bg: "var(--color-error-subtle)",
  },
};

const TierBadge = ({ riskLevel }) => {
  const tier = riskTierLabel(riskLevel);
  const styles = TONE_STYLES[tier.tone] ?? TONE_STYLES.success;
  return (
    <Box
      sx={{
        px: 1.25,
        py: 0.4,
        borderRadius: "var(--radius-3xl)",
        bgcolor: styles.bg,
        border: `1px solid ${styles.color}`,
      }}
    >
      <ReusableTypography
        variant="caption"
        fontWeight="semibold"
        sx={{ color: styles.color, textTransform: "capitalize" }}
      >
        {tier.label}
      </ReusableTypography>
    </Box>
  );
};

const ActionStatusPill = ({ label, checked }) => (
  <Box
    sx={{
      px: 1,
      py: 0.25,
      borderRadius: "var(--radius-3xl)",
      bgcolor: checked ? "var(--palette-primary-blue-10)" : "var(--palette-primary-blue-5)",
      border: "1px solid var(--palette-primary-blue-20)",
      flexShrink: 0,
    }}
  >
    <ReusableTypography variant="caption" fontWeight="semibold" color="primaryBlue">
      {label}
    </ReusableTypography>
  </Box>
);

const AiActionsPanel = ({
  actions = [],
  riskLevel,
  onOpenStudyPlan,
}) => {
  const [checkedMap, setCheckedMap] = useState({});

  useEffect(() => {
    const initial = {};
    actions.forEach((action) => {
      const text = String(action).toLowerCase();
      initial[action] =
        text.includes("monitoring") || text.includes("no immediate");
    });
    setCheckedMap(initial);
  }, [actions]);

  const toggleAction = (action) => {
    setCheckedMap((current) => ({
      ...current,
      [action]: !current[action],
    }));
  };

  return (
    <Box
      sx={{
        bgcolor: "var(--color-white)",
        border: "1px solid var(--palette-primary-blue-20)",
        borderRadius: "var(--radius-2xl)",
        p: 2.5,
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Stack spacing={1.5} sx={{ flex: 1 }}>
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          gap={1}
          flexWrap="wrap"
        >
          <ReusableTypography
            fontWeight="semibold"
            color="secondaryDark"
            sx={{ fontSize: "1.125rem" }}
          >
            AI recommended actions
          </ReusableTypography>
          <TierBadge riskLevel={riskLevel} />
        </Stack>
        <ReusableTypography variant="body" color="tertiaryBlue">
          Interventions suggested by the decision engine from your risk score.
        </ReusableTypography>

        <List dense disablePadding sx={{ flex: 1 }}>
          {actions.map((action) => {
            const checked = Boolean(checkedMap[action]);
            const badge = actionStatusBadge(action, checked);
            return (
              <ListItem key={action} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => toggleAction(action)}
                  sx={{
                    borderRadius: "var(--radius-lg)",
                    border: "1px solid var(--palette-primary-blue-10)",
                    py: 1,
                    alignItems: "flex-start",
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, mt: 0.1 }}>
                    <Checkbox
                      edge="start"
                      checked={checked}
                      tabIndex={-1}
                      disableRipple
                      sx={{
                        p: 0,
                        color: "var(--palette-primary-blue-30)",
                        "&.Mui-checked": { color: "var(--palette-primary-blue)" },
                      }}
                    />
                  </ListItemIcon>
                  <Stack
                    direction="row"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    spacing={1}
                    sx={{ flex: 1, minWidth: 0 }}
                  >
                    <ReusableTypography
                      variant="body"
                      color="secondaryDark"
                      sx={{
                        textDecoration: checked ? "line-through" : "none",
                        opacity: checked ? 0.75 : 1,
                        lineHeight: 1.5,
                      }}
                    >
                      {action}
                    </ReusableTypography>
                    <ActionStatusPill label={badge} checked={checked} />
                  </Stack>
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={1}
        sx={{
          pt: 2,
          mt: 1,
          borderTop: "1px solid var(--palette-primary-blue-10)",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <ReusableTypography variant="caption" color="tertiaryBlue">
          Click items to track personal progress
        </ReusableTypography>
        <Box
          component="button"
          type="button"
          onClick={() => onOpenStudyPlan?.()}
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            border: "none",
            background: "none",
            cursor: "pointer",
            p: 0,
            color: "var(--palette-primary-blue)",
            font: "inherit",
          }}
        >
          <ReusableTypography fontWeight="semibold" color="primaryBlue">
            Open study action plan
          </ReusableTypography>
          <ArrowForwardOutlinedIcon sx={{ fontSize: "1rem" }} />
        </Box>
      </Stack>
    </Box>
  );
};

export default AiActionsPanel;