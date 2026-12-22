"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead,
  TablePagination, TableRow, TextField, Typography, CircularProgress, InputAdornment,
} from "@mui/material";
import { SearchRounded } from "@mui/icons-material";

/**
 * Reusable list table.
 * columns: [{ field, label, render?(row), align? }]
 * actions?(row): node rendered in a trailing column
 */
export default function DataTable({
  title, columns, rows, loading, actions, toolbar, rowKey = "_id", emptyText = "No records yet",
  searchPlaceholder = "Search...",
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // A new set of rows (e.g. a filter changed) starts again from the first page
  useEffect(() => { setPage(0); }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      columns.some((c) => String(c.searchValue ? c.searchValue(r) : r[c.field] ?? "").toLowerCase().includes(q))
    );
  }, [rows, columns, search]);

  const visible = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const colCount = columns.length + (actions ? 1 : 0);

  return (
    <Paper>
      <Box sx={{ p: 2, display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>{title}</Typography>
        <TextField
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          sx={{ width: 240 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>
              ),
            },
          }}
        />
        {toolbar}
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((c) => (
                <TableCell key={c.field} align={c.align}>{c.label}</TableCell>
              ))}
              {actions && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={colCount} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : visible.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colCount} align="center" sx={{ py: 6, color: "text.secondary" }}>
                  {search ? "No matching records" : emptyText}
                </TableCell>
              </TableRow>
            ) : (
              visible.map((row) => (
                <TableRow key={row[rowKey]} hover>
                  {columns.map((c) => (
                    <TableCell key={c.field} align={c.align}>
                      {c.render ? c.render(row) : row[c.field] ?? "—"}
                    </TableCell>
                  ))}
                  {actions && <TableCell align="right">{actions(row)}</TableCell>}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filtered.length}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
        onPageChange={(_, p) => setPage(p)}
        onRowsPerPageChange={(e) => { setRowsPerPage(+e.target.value); setPage(0); }}
      />
    </Paper>
  );
}
