import { useMemo, useState } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import { ReusableDropdown, ReusableTypography } from "@components";
import RiskLevelBadge from "./RiskLevelBadge";
import { formatRiskFilterLabel } from "./riskUtils";

const FILTER_OPTIONS = [
  { value: "all", label: "All levels" },
  { value: "High", label: "High risk" },
  { value: "Medium", label: "Medium risk" },
  { value: "Low", label: "Low risk" },
];

const StudentRiskTable = ({ students = [] }) => {
  const [levelFilter, setLevelFilter] = useState("all");

  const filtered = useMemo(() => {
    if (levelFilter === "all") {
      return students;
    }
    return students.filter(
      (row) =>
        String(row.risk_level).toLowerCase() === levelFilter.toLowerCase(),
    );
  }, [students, levelFilter]);

  return (
    <Box
      sx={{
        bgcolor: "var(--color-white)",
        border: "1px solid var(--palette-primary-blue-20)",
        borderRadius: "var(--radius-2xl)",
        p: 2.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          mb: 2,
        }}
      >
        <ReusableTypography
          fontWeight="semibold"
          color="secondaryDark"
          sx={{ fontSize: "1.125rem" }}
        >
          Student risk overview
        </ReusableTypography>
        <ReusableDropdown
          options={FILTER_OPTIONS}
          value={levelFilter}
          onChange={(event) => setLevelFilter(event.target.value)}
          placeholder="Filter by risk"
          width="220px"
        />
      </Box>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Student</TableCell>
              <TableCell>Roll no.</TableCell>
              <TableCell align="right">Risk score</TableCell>
              <TableCell>Risk level</TableCell>
              <TableCell>Attendance</TableCell>
              <TableCell align="right">Avg marks</TableCell>
              <TableCell align="right">Delays</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <ReusableTypography color="tertiaryBlue">
                    No students match {formatRiskFilterLabel(levelFilter)}.
                  </ReusableTypography>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((row) => (
                <TableRow key={row.student_id ?? row.id}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.roll_no ?? "—"}</TableCell>
                  <TableCell align="right">{row.risk_score}%</TableCell>
                  <TableCell>
                    <RiskLevelBadge level={row.risk_level} />
                  </TableCell>
                  <TableCell>{row.factors?.attendance ?? "—"}</TableCell>
                  <TableCell align="right">
                    {row.factors?.avg_marks ?? "—"}
                  </TableCell>
                  <TableCell align="right">
                    {row.factors?.assignment_delays ?? "—"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default StudentRiskTable;