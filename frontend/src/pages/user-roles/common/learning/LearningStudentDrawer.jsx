import {
  Box,
  CircularProgress,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
} from "@mui/material";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CloseIcon from "@mui/icons-material/Close";

import { ReusableButton, ReusableTypography } from "@components";
import { useStudentLearning } from "@/hooks/useLearning";
import RiskLevelBadge from "@/pages/user-roles/common/student-profile/risk/RiskLevelBadge";

import SeverityBadge from "./SeverityBadge";
import { formatPercent, formatSigned, severityStyle } from "./learningUtils";

const DRAWER_WIDTH = 620;

const SectionLabel = ({ children }) => (
  <ReusableTypography
    fontWeight="semibold"
    color="secondaryDark"
    sx={{
      fontSize: "0.6875rem",
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      mb: 1.25,
    }}
  >
    {children}
  </ReusableTypography>
);

const outlinedBoxSx = {
  borderRadius: "var(--radius-2xl)",
  border: "1px solid var(--palette-primary-blue-20)",
  p: 2,
};

/** Faculty / admin drawer: one student's weak areas and recommendations. */
const LearningStudentDrawer = ({
  open,
  onClose,
  student,
  onAnalyze,
  analyzing = false,
}) => {
  const { data: learning, isPending, isError } = useStudentLearning(
    student?.student_id,
    { enabled: open },
  );

  const subtitle = [student?.name, student?.roll_no && `Roll No: ${student.roll_no}`]
    .filter(Boolean)
    .join(" · ");
  const topics = learning?.weak_topics ?? [];
  const lines = learning?.recommendations ?? [];

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: false }}
      slotProps={{
        backdrop: { sx: { backgroundColor: "rgba(19, 33, 49, 0.45)" } },
        paper: {
          sx: {
            width: { xs: "100%", sm: DRAWER_WIDTH },
            maxWidth: "100%",
            boxSizing: "border-box",
            backgroundColor: "var(--color-white)",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            maxHeight: "100dvh",
          },
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
          height: "100%",
          px: 3,
          pt: 3,
          pb: 0,
        }}
      >
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          spacing={2}
          sx={{ flexShrink: 0 }}
        >
          <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ flex: 1 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                bgcolor: "var(--palette-primary-blue-10)",
                border: "1px solid var(--palette-primary-blue-20)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                color: "var(--palette-primary-blue)",
              }}
            >
              <AutoStoriesOutlinedIcon />
            </Box>
            <Stack spacing={0.5} sx={{ minWidth: 0 }}>
              <ReusableTypography variant="h1" color="secondaryDark">
                Learning plan
              </ReusableTypography>
              <ReusableTypography variant="caption" color="tertiaryBlue">
                {subtitle}
              </ReusableTypography>
            </Stack>
          </Stack>
          <IconButton
            aria-label="Close drawer"
            onClick={onClose}
            sx={{ color: "var(--palette-primary-blue)" }}
          >
            <CloseIcon />
          </IconButton>
        </Stack>

        <Box
          sx={{
            mt: 2.5,
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            pr: 0.5,
            mr: -0.5,
          }}
        >
          {isPending ? (
            <Stack alignItems="center" py={4}>
              <CircularProgress size={28} />
            </Stack>
          ) : isError ? (
            <ReusableTypography color="tertiaryBlue">
              The learning plan could not be loaded.
            </ReusableTypography>
          ) : !learning?.has_data || 0 === topics.length ? (
            <Box sx={outlinedBoxSx}>
              <ReusableTypography color="tertiaryBlue">
                {learning?.message ?? "No weak topics detected."}
              </ReusableTypography>
            </Box>
          ) : (
            <Stack spacing={2.5} sx={{ pb: 2 }}>
              <Box
                sx={{
                  ...outlinedBoxSx,
                  bgcolor: "var(--palette-primary-blue-5)",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                  flexWrap="wrap"
                >
                  <Stack spacing={0.5}>
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      Learner profile (K-Means)
                    </ReusableTypography>
                    <ReusableTypography fontWeight="semibold" color="secondaryDark">
                      {learning.learning_profile?.label ?? "—"}
                    </ReusableTypography>
                    <ReusableTypography variant="caption" color="tertiaryBlue">
                      {learning.weak_subjects.length} weak subject(s) ·{" "}
                      {topics.length} weak topic(s)
                    </ReusableTypography>
                  </Stack>
                  {learning.risk ? (
                    <Stack spacing={0.5} alignItems="flex-end">
                      <ReusableTypography variant="caption" color="tertiaryBlue">
                        Risk Prediction
                      </ReusableTypography>
                      <RiskLevelBadge level={learning.risk.risk_level} />
                    </Stack>
                  ) : null}
                </Stack>
              </Box>

              <Box>
                <SectionLabel>Weak topics</SectionLabel>
                <Stack spacing={1.25}>
                  {topics.map((topic) => {
                    const style = severityStyle(topic.severity);
                    return (
                      <Box
                        key={topic.topic_id}
                        sx={{
                          p: 1.75,
                          borderRadius: "var(--radius-xl)",
                          bgcolor: style.track,
                          border: `1px solid ${style.main}`,
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="flex-start"
                          gap={1}
                        >
                          <Stack spacing={0.5} sx={{ flex: 1 }}>
                            <ReusableTypography fontWeight="semibold" color="secondaryDark">
                              {topic.priority}. {topic.topic}
                            </ReusableTypography>
                            <ReusableTypography variant="caption" color="secondaryDark">
                              {topic.subject} · {formatPercent(topic.score)}
                              {topic.class_average != null
                                ? ` · class ${formatPercent(topic.class_average)} (${formatSigned(topic.performance_gap)} pts)`
                                : ""}
                            </ReusableTypography>
                          </Stack>
                          <SeverityBadge severity={topic.severity} />
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              </Box>

              <Box>
                <SectionLabel>AI recommendations</SectionLabel>
                <Box sx={outlinedBoxSx}>
                  <List dense disablePadding>
                    {lines.map((line) => (
                      <ListItem
                        key={line}
                        disableGutters
                        sx={{ alignItems: "flex-start", py: 0.5 }}
                      >
                        <ListItemIcon sx={{ minWidth: 36, mt: 0.25 }}>
                          <CheckCircleOutlineOutlinedIcon
                            sx={{ fontSize: 20, color: "var(--palette-primary-blue)" }}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={line}
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: "0.875rem",
                                color: "var(--color-text-secondary)",
                              },
                            },
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Box>
              </Box>
            </Stack>
          )}
        </Box>

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1.5}
          sx={{
            flexShrink: 0,
            pt: 2,
            pb: 3,
            borderTop: "1px solid var(--palette-primary-blue-20)",
            backgroundColor: "var(--color-white)",
          }}
        >
          <ReusableButton
            text={analyzing ? "Analyzing…" : "Re-run analysis"}
            variant="outlined"
            color="var(--palette-primary-blue)"
            borderColor="var(--palette-primary-blue-30)"
            borderRadius="var(--radius-lg)"
            disabled={analyzing || !onAnalyze}
            onClick={() => onAnalyze?.(student)}
          />
          <ReusableButton
            text="Done"
            variant="contained"
            color="var(--color-button-primary)"
            borderRadius="var(--radius-lg)"
            onClick={onClose}
          />
        </Stack>
      </Box>
    </Drawer>
  );
};

export default LearningStudentDrawer;
