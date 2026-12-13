import { useMemo, useState } from "react";
import {
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Paper,
  CircularProgress,
  Box,
  Stack,
} from "@mui/material";
import { ReusableButton, ReusableTypography } from "@components";

const ReusableTable = ({
  columnData,
  rowData = [],
  loading = false,
  emptyMessage = "No records found",
  width = "100%",
  defaultRowsPerPage = 10,
  showPagination = true,
  sx = {},
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage] = useState(defaultRowsPerPage);

  const totalCount = rowData.length;
  const maxPage = Math.max(0, Math.ceil(totalCount / rowsPerPage) - 1);
  const effectivePage = Math.min(page, maxPage);

  const paginatedRows = useMemo(() => {
    const start = effectivePage * rowsPerPage;
    return rowData.slice(start, start + rowsPerPage);
  }, [rowData, effectivePage, rowsPerPage]);

  const rangeFrom = totalCount === 0 ? 0 : effectivePage * rowsPerPage + 1;
  const rangeTo = Math.min((effectivePage + 1) * rowsPerPage, totalCount);

  const showPaginator = showPagination && !loading && totalCount > 10;

  return (
    <Paper
      sx={{
        width,
        border: "var(--border-subtle-hover)",
        borderRadius: "var(--radius-xl)",
        boxShadow: "none",
        overflow: "hidden",
        ...sx,
      }}
    >
      <TableContainer>
        <Table
          sx={
            showPaginator
              ? {
                  "& tbody .MuiTableRow-root:last-child .MuiTableCell-root": {
                    borderBottom: "none",
                  },
                }
              : undefined
          }
        >
          <TableHead
            sx={{
              "& .MuiTableCell-root": {
                backgroundColor: "var(--palette-primary-blue-10)",
                py: 1.25,
              },
            }}
          >
            <TableRow>
              {columnData.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align || "left"}
                  sx={{
                    textTransform: "uppercase",
                    color: "var(--color-text-placeholder)",
                  }}
                >
                  {typeof column.renderHeader === "function"
                    ? column.renderHeader(column)
                    : column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody
            sx={{
              "& .MuiTableCell-root": {
                py: 1.75,
                fontSize: "var(--font-size-sm)",
              },
              "& .MuiTableRow-root:hover .MuiTableCell-root": {
                backgroundColor: "var(--palette-primary-blue-5)",
              },
              "& .MuiTableRow-root:last-child .MuiTableCell-root": {
                borderBottom: "none",
              },
            }}
          >
            {loading ? (
              <TableRow>
                <TableCell colSpan={columnData.length} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : rowData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columnData.length}
                  align="center"
                  sx={{ py: 3, color: "var(--color-text-placeholder)" }}
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((row) => (
                <TableRow key={row.id} hover>
                  {columnData.map((column) => (
                    <TableCell key={column.id} align={column.align || "left"}>
                      {typeof column.render === "function"
                        ? column.render(row)
                        : row[column.id]}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {showPaginator && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2,
            py: 1.25,
            borderTop: "var(--border-subtle-hover)",
          }}
        >
          <ReusableTypography variant="caption" color="placeholder">
            {`Showing ${rangeFrom}–${rangeTo} of ${totalCount}`}
          </ReusableTypography>
          <Stack direction="row" spacing={1}>
            <ReusableButton
              text="Previous"
              variant="outlined"
              size="small"
              color="var(--color-text-placeholder)"
              borderColor="var(--palette-primary-blue-30)"
              borderRadius="var(--radius-md)"
              disabled={effectivePage === 0}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            />
            <ReusableButton
              text="Next"
              variant="outlined"
              size="small"
              color="var(--color-text-placeholder)"
              borderColor="var(--palette-primary-blue-30)"
              borderRadius="var(--radius-md)"
              disabled={effectivePage >= maxPage}
              onClick={() =>
                setPage((current) => Math.min(maxPage, current + 1))
              }
            />
          </Stack>
        </Box>
      )}
    </Paper>
  );
};

export default ReusableTable;