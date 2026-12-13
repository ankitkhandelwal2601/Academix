import { useMemo, useState } from "react";
import {
  Box,
  CircularProgress,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import { ReusableButton, ReusableTypography } from "@components";
import useAuth from "@/hooks/useAuth";
import {
  useAnalyzeStudentLearning,
  useLearningDashboard,
} from "@/hooks/useLearning";
import RiskLevelBadge from "@/pages/user-roles/common/student-profile/risk/RiskLevelBadge";
import { normalizeCollegeId } from "@/utils/college-admin/facultyMentorOptions";

import LearningStudentDrawer from "./LearningStudentDrawer";
import SeverityBadge from "./SeverityBadge";
import { LEARNING_CARD_SX } from "./learningUtils";

const SummaryCard = ({ label, count, accent }) => (
  <Box
    sx={{
      p: 2,
      borderRadius: "var(--radius-2xl)",
      bgcolor: "var(--color-white)",
      border: "1px solid var(--palette-primary-blue-20)",
    }}
  >
    <Stack spacing={0.5}>
      <ReusableTypography variant="caption" color="tertiaryBlue">
        {label}
      </ReusableTypography>
      <ReusableTypography variant="h4" sx={{ color: accent }}>
        {count ?? 0}
      </ReusableTypography>
    </Stack>
  </Box>
);

/**
 * Faculty (mentees) and college admin (whole college) view of Module 2.
 */
const LearningDashboard = () => {
  const { user } = useAuth();
  const collegeId = normalizeCollegeId(user?.college_id);
  const isFaculty = "faculty" === user?.role;
  const mentorId = isFaculty ? user?.id : null;

  const { data, isPending, isError } = useLearningDashboard({
    collegeId,
    mentorId,
  });
  const analyze = useAnalyzeStudentLearning();

  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const students = useMemo(() => data?.students ?? [], [data]);
  const summary = data?.summary;

  const handleAnalyze = (student) => {
    setFeedback(null);
    analyze.mutate(
      { studentId: student.student_id, actorId: user?.id, collegeId },
      {
        onSuccess: () =>
          setFeedback({
            type: "success",
            text: `Analysis updated for ${student.name}.`,
          }),
        onError: (error) =>
          setFeedback({
            type: "error",
            text:
              error?.response?.data?.message ||
              `Could not analyze ${student.name}.`,
          }),
      },
    );
  };

  const analyzingId = analyze.isPending
    ? analyze.variables?.studentId
    : null;

  return (
    <Stack spacing={3}>
      <Box>
        <ReusableTypography variant="h1" color="secondaryDark">
          Learning Recommendation
        </ReusableTypography>
        <ReusableTypography variant="body" color="tertiaryBlue">
          Weak subjects and topics for{" "}
          {isFaculty ? "your mentees" : "students in your college"}, detected
          from topic-level quiz, assignment and exam scores (Module 2).
        </ReusableTypography>
      </Box>

      {isPending ? (
        <Stack alignItems="center" py={4}>
          <CircularProgress size={32} />
        </Stack>
      ) : isError ? (
        <Box sx={LEARNING_CARD_SX}>
          <ReusableTypography color="tertiaryBlue">
            The learning dashboard could not be loaded.
          </ReusableTypography>
        </Box>
      ) : (
        <>
          <Grid container spacing={2}>
            <Grid size={{ xs: 6, md: 3 }}>
              <SummaryCard
                label="Students with weak topics"
                count={summary?.with_weak_topics}
                accent="var(--color-warning)"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <SummaryCard
                label="Critical weak areas"
                count={summary?.critical}
                accent="var(--color-error)"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <SummaryCard
                label="At risk with weak topics"
                count={summary?.at_risk_with_weak_topics}
                accent="var(--color-error)"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <SummaryCard
                label="Students with topic scores"
                count={summary?.with_data}
                accent="var(--palette-primary-blue)"
              />
            </Grid>
          </Grid>

          <Box sx={LEARNING_CARD_SX}>
            <Stack spacing={0.5} sx={{ mb: 2 }}>
              <ReusableTypography
                fontWeight="semibold"
                color="secondaryDark"
                sx={{ fontSize: "1.125rem" }}
              >
                Student learning overview
              </ReusableTypography>
              <ReusableTypography variant="caption" color="tertiaryBlue">
                Students flagged by Risk Prediction who also have weak topics
                are listed first.
              </ReusableTypography>
            </Stack>

            {feedback ? (
              <ReusableTypography
                variant="caption"
                sx={{
                  display: "block",
                  mb: 1.5,
                  color:
                    "success" === feedback.type
                      ? "var(--color-success)"
                      : "var(--color-error)",
                }}
              >
                {feedback.text}
              </ReusableTypography>
            ) : null}

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Roll no.</TableCell>
                    <TableCell align="right">Weak subjects</TableCell>
                    <TableCell align="right">Weak topics</TableCell>
                    <TableCell>Top weak topic</TableCell>
                    <TableCell>Severity</TableCell>
                    <TableCell>Risk level</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8}>
                        <ReusableTypography color="tertiaryBlue">
                          No students found.
                        </ReusableTypography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    students.map((row) => (
                      <TableRow key={row.student_id}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell>{row.roll_no ?? "—"}</TableCell>
                        <TableCell align="right">
                          {row.has_data ? row.weak_subject_count : "—"}
                        </TableCell>
                        <TableCell align="right">
                          {row.has_data ? row.weak_topic_count : "—"}
                        </TableCell>
                        <TableCell>
                          {row.top_weak_topic ? (
                            <Stack>
                              <span>{row.top_weak_topic}</span>
                              <ReusableTypography variant="caption" color="tertiaryBlue">
                                {row.top_weak_subject}
                              </ReusableTypography>
                            </Stack>
                          ) : row.has_data ? (
                            "None"
                          ) : (
                            <ReusableTypography variant="caption" color="tertiaryBlue">
                              No topic scores
                            </ReusableTypography>
                          )}
                        </TableCell>
                        <TableCell>
                          {row.top_severity ? (
                            <SeverityBadge severity={row.top_severity} />
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>
                          {row.risk_level ? (
                            <RiskLevelBadge level={row.risk_level} />
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <ReusableButton
                              text="View plan"
                              variant="outlined"
                              size="small"
                              color="var(--palette-primary-blue)"
                              borderColor="var(--palette-primary-blue-30)"
                              borderRadius="var(--radius-md)"
                              disabled={!row.has_data}
                              onClick={() => setSelected(row)}
                            />
                            <ReusableButton
                              text={analyzingId === row.student_id ? "Analyzing…" : "Analyze"}
                              variant="outlined"
                              size="small"
                              color="var(--palette-primary-blue)"
                              borderColor="var(--palette-primary-blue-30)"
                              borderRadius="var(--radius-md)"
                              disabled={!row.has_data || analyze.isPending}
                              onClick={() => handleAnalyze(row)}
                            />
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </>
      )}

      <LearningStudentDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        student={selected}
        onAnalyze={handleAnalyze}
        analyzing={analyze.isPending && analyzingId === selected?.student_id}
      />
    </Stack>
  );
};

export default LearningDashboard;
