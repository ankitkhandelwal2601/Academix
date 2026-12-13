import { Box, Link, Stack } from "@mui/material";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import PlayCircleOutlinedIcon from "@mui/icons-material/PlayCircleOutlined";

import { ReusableTypography } from "@components";

import LearningSectionCard from "./LearningSectionCard";
import SeverityBadge from "./SeverityBadge";
import {
  RESOURCE_TYPE_LABELS,
  formatPercent,
  severityStyle,
} from "./learningUtils";

const SubLabel = ({ children }) => (
  <ReusableTypography
    fontWeight="semibold"
    color="secondaryDark"
    sx={{
      fontSize: "0.6875rem",
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      mb: 1,
    }}
  >
    {children}
  </ReusableTypography>
);

export const RecommendedTopicsCard = ({ items = [], severityActions = [] }) => (
  <LearningSectionCard
    title="Recommended topics"
    subtitle="Study these first, in priority order"
  >
    <Stack spacing={1.5}>
      {items.map((item) => {
        const style = severityStyle(item.severity);
        return (
          <Box
            key={item.topic_id}
            sx={{
              p: 1.75,
              borderRadius: "var(--radius-xl)",
              borderLeft: `4px solid ${style.main}`,
              bgcolor: "var(--palette-primary-blue-5)",
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={1}
              sx={{ mb: 0.5 }}
            >
              <ReusableTypography fontWeight="semibold" color="secondaryDark">
                {item.priority}. {item.topic}
              </ReusableTypography>
              <SeverityBadge severity={item.severity} />
            </Stack>
            <ReusableTypography variant="caption" color="tertiaryBlue">
              {item.subject} · {formatPercent(item.score)}
            </ReusableTypography>
            <ReusableTypography
              variant="body"
              color="secondaryDark"
              sx={{ mt: 0.75, lineHeight: 1.5 }}
            >
              {item.text}
            </ReusableTypography>
          </Box>
        );
      })}

      {severityActions.length ? (
        <Box sx={{ pt: 1 }}>
          <SubLabel>Actions by severity</SubLabel>
          <Stack spacing={1.25}>
            {severityActions.map((group) => (
              <Box key={group.severity}>
                <SeverityBadge severity={group.severity} />
                <Stack spacing={0.5} sx={{ mt: 1 }}>
                  {group.actions.map((action) => (
                    <Stack
                      key={action}
                      direction="row"
                      spacing={1}
                      alignItems="flex-start"
                    >
                      <CheckCircleOutlineOutlinedIcon
                        sx={{
                          fontSize: 18,
                          mt: 0.25,
                          color: "var(--palette-primary-blue)",
                        }}
                      />
                      <ReusableTypography color="secondaryDark">
                        {action}
                      </ReusableTypography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            ))}
          </Stack>
        </Box>
      ) : null}
    </Stack>
  </LearningSectionCard>
);

const RESOURCE_ICONS = {
  video: PlayCircleOutlinedIcon,
  pdf: PictureAsPdfOutlinedIcon,
  notes: ArticleOutlinedIcon,
  article: ArticleOutlinedIcon,
};

export const LearningResourcesCard = ({ resources = [] }) => (
  <LearningSectionCard
    title="Learning resources"
    subtitle="Matched to your weak topics. Links open a search for the title."
  >
    {resources.length === 0 ? (
      <ReusableTypography color="tertiaryBlue">
        No resources available for these topics yet.
      </ReusableTypography>
    ) : (
      <Stack spacing={1}>
        {resources.map((resource) => {
          const Icon = RESOURCE_ICONS[resource.type] ?? ArticleOutlinedIcon;
          return (
            <Link
              key={`${resource.topic}-${resource.title}`}
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              underline="none"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                p: 1.5,
                borderRadius: "var(--radius-xl)",
                border: "1px solid var(--palette-primary-blue-20)",
                color: "inherit",
                "&:hover": { bgcolor: "var(--palette-primary-blue-5)" },
              }}
            >
              <Icon sx={{ color: "var(--palette-primary-blue)" }} />
              <Stack spacing={0.25} sx={{ flex: 1, minWidth: 0 }}>
                <ReusableTypography fontWeight="semibold" color="secondaryDark">
                  {resource.title}
                </ReusableTypography>
                <ReusableTypography variant="caption" color="tertiaryBlue">
                  {RESOURCE_TYPE_LABELS[resource.type] ?? resource.type} ·{" "}
                  {resource.topic}
                </ReusableTypography>
              </Stack>
              <OpenInNewIcon
                sx={{ fontSize: 18, color: "var(--palette-primary-blue)" }}
              />
            </Link>
          );
        })}
      </Stack>
    )}
  </LearningSectionCard>
);

export const PracticeQuestionsCard = ({ groups = [] }) => (
  <LearningSectionCard
    title="Practice questions"
    subtitle="Sample questions per weak topic, easiest first for critical topics"
  >
    {groups.length === 0 ? (
      <ReusableTypography color="tertiaryBlue">
        No practice questions available.
      </ReusableTypography>
    ) : (
      <Stack spacing={2}>
        {groups.map((group) => (
          <Box key={group.topic}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={1}
              sx={{ mb: 1 }}
            >
              <ReusableTypography fontWeight="semibold" color="secondaryDark">
                {group.topic}
              </ReusableTypography>
              <ReusableTypography variant="caption" color="tertiaryBlue">
                Target: {group.target_count} questions
              </ReusableTypography>
            </Stack>
            <Stack spacing={0.75}>
              {group.questions.map((question, index) => (
                <Stack
                  key={question.text}
                  direction="row"
                  spacing={1.25}
                  alignItems="flex-start"
                  sx={{
                    p: 1.25,
                    borderRadius: "var(--radius-lg)",
                    bgcolor: "var(--palette-primary-blue-5)",
                  }}
                >
                  <ReusableTypography
                    variant="caption"
                    fontWeight="semibold"
                    color="primaryBlue"
                    sx={{ mt: 0.125 }}
                  >
                    Q{index + 1}
                  </ReusableTypography>
                  <ReusableTypography color="secondaryDark" sx={{ flex: 1 }}>
                    {question.text}
                  </ReusableTypography>
                  <ReusableTypography
                    variant="caption"
                    color="tertiaryBlue"
                    sx={{ textTransform: "capitalize", flexShrink: 0 }}
                  >
                    {question.difficulty}
                  </ReusableTypography>
                </Stack>
              ))}
            </Stack>
          </Box>
        ))}
      </Stack>
    )}
  </LearningSectionCard>
);
