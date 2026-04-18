import { useState, useEffect, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
} from '@tanstack/react-table';
import { Search, ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight, Check, X, Filter, Loader2 } from 'lucide-react';
import { useLeadStore } from '../../stores/leadStore';
import StatusBadge from '../shared/StatusBadge';
import PriorityBadge from '../shared/PriorityBadge';
import { relativeTime, formatReminderDate } from '../../lib/utils';
import { getStatuses, getStatusLabels, getStatusColors, PRIORITIES, PRIORITY_LABELS, PRIORITY_COLORS } from '../../lib/constants';
import BulkActionBar from './BulkActionBar';
import ConfirmDialog from '../shared/ConfirmDialog';
import { useToast } from '../shared/Toast';

const PAGE_SIZE = 50;
const columnHelper = createColumnHelper();

function Checkbox({ checked, indeterminate, onChange }) {
  return (
    <label
      style={{
        width: 16, height: 16, borderRadius: 3, display: 'flex',
        alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
        background: checked || indeterminate ? 'var(--color-accent)' : 'var(--color-bg-elevated)',
        border: checked || indeterminate ? 'none' : '1px solid var(--color-border-subtle)',
        transition: 'background 100ms',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        ref={(el) => { if (el) el.indeterminate = indeterminate; }}
        style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
      />
      {(checked || indeterminate) && (
        <Check size={11} color="#06090f" strokeWidth={3} />
      )}
    </label>
  );
}

function FilterChip({ label, count, isActive, onClick, colors }) {
  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '5px 12px',
    borderRadius: 20,
    fontSize: 12,
    fontFamily: "'Geist Sans', sans-serif",
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
    transition: 'background 100ms, color 100ms, border 100ms',
  };

  if (isActive && colors) {
    return (
      <button onClick={onClick} style={{
        ...baseStyle,
        background: colors.bg,
        color: colors.color,
        border: `1px solid ${colors.color}`,
      }}>
        {label}
        <span style={{
          background: 'rgba(255,255,255,0.15)',
          padding: '0 6px',
          borderRadius: 10,
          fontSize: 11,
        }}>{count}</span>
      </button>
    );
  }

  return (
    <button onClick={onClick} style={{
      ...baseStyle,
      background: isActive ? 'var(--color-accent-muted)' : 'var(--color-bg-elevated)',
      color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
      border: isActive ? '1px solid var(--color-accent)' : '1px solid var(--color-border-subtle)',
    }}>
      {label}
      {count !== undefined && (
        <span style={{
          background: isActive ? 'rgba(139, 92, 246, 0.2)' : 'var(--color-bg-surface)',
          padding: '0 6px',
          borderRadius: 10,
          fontSize: 11,
        }}>{count}</span>
      )}
    </button>
  );
}

export default function LeadTable({ searchInputRef }) {
  const {
    leads, filters, leadCounts, priorityCounts,
    updateFilters, clearFilters, selectLead, selectedLeadId,
    bulkUpdateLeads, bulkDeleteLeads
  } = useLeadStore();
  const toast = useToast();

  const [sorting, setSorting] = useState([]);
  const [rowSelection, setRowSelection] = useState({});
  const [searchLocal, setSearchLocal] = useState(filters.search);
  const [showBulkDelete, setShowBulkDelete] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchLocal !== filters.search) {
        updateFilters({ search: searchLocal });
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchLocal]);

  useEffect(() => {
    setSearchLocal(filters.search);
  }, [filters.search]);

  const [searchFocused, setSearchFocused] = useState(false);

  const columns = useMemo(() => [
    columnHelper.display({
      id: 'select',
      size: 32,
      minSize: 32,
      maxSize: 32,
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
        />
      ),
    }),
    columnHelper.accessor('business_name', {
      header: 'Business',
      size: 999,
      cell: (info) => (
        <span style={{ fontWeight: 500, color: 'var(--color-text-primary)', fontSize: 13 }}>
          {info.getValue()}
        </span>
      ),
    }),
    columnHelper.accessor('contact_name', {
      header: 'Contact',
      size: 180,
      cell: (info) => (
        <span style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>
          {info.getValue() || '—'}
        </span>
      ),
    }),
    columnHelper.accessor('location', {
      header: 'Location',
      size: 160,
      cell: (info) => (
        <span style={{ color: 'var(--color-text-secondary)', fontSize: 13 }}>
          {info.getValue() || '—'}
        </span>
      ),
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      size: 130,
      cell: (info) => <StatusBadge status={info.getValue()} />,
    }),
    columnHelper.accessor('priority', {
      header: 'Priority',
      size: 100,
      cell: (info) => <PriorityBadge priority={info.getValue()} />,
    }),
    columnHelper.accessor('last_activity_at', {
      header: 'Activity',
      size: 110,
      cell: (info) => (
        <span style={{ color: 'var(--color-text-tertiary)', fontSize: 12, fontFamily: "'Geist Sans', sans-serif" }}>
          {relativeTime(info.getValue())}
        </span>
      ),
    }),
    columnHelper.accessor('next_reminder_at', {
      header: 'Reminder',
      size: 120,
      cell: (info) => (
        <span style={{
          color: info.getValue() && formatReminderDate(info.getValue()) === 'Overdue'
            ? '#ef4444'
            : 'var(--color-text-tertiary)',
          fontSize: 12,
          fontFamily: "'Geist Sans', sans-serif",
        }}>
          {formatReminderDate(info.getValue())}
        </span>
      ),
    }),
  ], []);

  const table = useReactTable({
    data: leads,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row) => String(row.id),
    initialState: {
      pagination: { pageSize: PAGE_SIZE },
    },
  });

  const selectedRows = table.getSelectedRowModel().rows;
  const selectedIds = selectedRows.map(r => r.original.id);

  const handleBulkStatus = async (status) => {
    if (selectedIds.length === 0 || isLoading) return;

    const count = selectedIds.length;
    const statusLabel = getStatusLabels()[status] || status;

    setIsLoading(true);
    try {
      await bulkUpdateLeads(selectedIds, { status });
      table.resetRowSelection();
      toast.showSuccess(`Updated ${count} lead${count > 1 ? 's' : ''} to "${statusLabel}"`);
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.showError(`Failed to update status: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkPriority = async (priority) => {
    if (selectedIds.length === 0 || isLoading) return;

    const count = selectedIds.length;
    const priorityLabel = PRIORITY_LABELS[priority] || priority;

    setIsLoading(true);
    try {
      await bulkUpdateLeads(selectedIds, { priority });
      table.resetRowSelection();
      toast.showSuccess(`Updated ${count} lead${count > 1 ? 's' : ''} to ${priorityLabel} priority`);
    } catch (error) {
      console.error('Failed to update priority:', error);
      toast.showError(`Failed to update priority: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0 || isLoading) return;

    const count = selectedIds.length;

    setIsLoading(true);
    try {
      await bulkDeleteLeads(selectedIds);
      table.resetRowSelection();
      setShowBulkDelete(false);
      toast.showToast(`Deleted ${count} lead${count > 1 ? 's' : ''}`, 'delete');
    } catch (error) {
      console.error('Failed to delete leads:', error);
      toast.showError(`Failed to delete: ${error.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const activeStatusFilter = filters.status;
  const activePriorityFilter = filters.priority;
  const hasFilters = filters.status !== 'all' || filters.priority !== 'all' || filters.search !== '';

  const handleStatusClick = (status) => {
    updateFilters({ status: activeStatusFilter === status ? 'all' : status });
  };

  const handlePriorityClick = (priority) => {
    updateFilters({ priority: activePriorityFilter === priority ? 'all' : priority });
  };

  const { pageIndex, pageSize } = table.getState().pagination;
  const totalRows = table.getFilteredRowModel().rows.length;
  const startRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const endRow = Math.min((pageIndex + 1) * pageSize, totalRows);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Filter Bar */}
      <div style={{ flexShrink: 0, borderBottom: '1px solid var(--color-border-subtle)' }}>
        {/* Search Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
          {/* Search Input */}
          <div
            style={{
              width: 280,
              display: 'flex',
              alignItems: 'center',
              padding: '0 12px',
              background: 'var(--color-bg-elevated)',
              border: `1px solid ${searchFocused ? 'var(--color-border-strong)' : 'var(--color-border-subtle)'}`,
              borderRadius: 8,
              transition: 'border-color 150ms',
              flexShrink: 0,
            }}
          >
            <Search size={16} style={{ color: 'var(--color-text-tertiary)', flexShrink: 0 }} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by business, contact, location..."
              value={searchLocal}
              onChange={(e) => setSearchLocal(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                color: 'var(--color-text-primary)',
                fontSize: 13,
                fontFamily: "'Geist Sans', sans-serif",
                padding: '8px 8px',
                outline: 'none',
              }}
            />
            {searchLocal && (
              <button
                onClick={() => { setSearchLocal(''); updateFilters({ search: '' }); }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 2,
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--color-text-tertiary)',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter indicator + Clear */}
          {hasFilters && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                background: 'var(--color-accent-muted)',
                borderRadius: 6,
                fontSize: 12,
                fontFamily: "'Geist Sans', sans-serif",
                color: 'var(--color-accent)',
              }}>
                <Filter size={14} />
                Filters active
              </span>
              <button
                onClick={clearFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-secondary)',
                  fontSize: 12,
                  fontFamily: "'Geist Sans', sans-serif",
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Clear all
              </button>
            </div>
          )}

          {/* Loading indicator */}
          {isLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Loader2 size={16} style={{ animation: 'spin 1s linear infinite', color: 'var(--color-accent)' }} />
              <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontFamily: "'Geist Sans', sans-serif" }}>
                Processing...
              </span>
            </div>
          )}
        </div>

        {/* Status Filters */}
        <div style={{ padding: '0 16px 8px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 6,
          }}>
            <span style={{
              fontSize: 10,
              fontWeight: 600,
              fontFamily: "'Geist Sans', sans-serif",
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: 'var(--color-text-tertiary)',
              flexShrink: 0,
              width: 50,
            }}>Status</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1 }}>
              <FilterChip
                label="All"
                count={leadCounts.total || 0}
                isActive={activeStatusFilter === 'all'}
                onClick={() => updateFilters({ status: 'all' })}
              />
              {(() => {
                const statuses = getStatuses();
                return statuses.map((s) => {
                  const isActive = activeStatusFilter === s;
                  const colors = getStatusColors()[s];
                  return (
                    <FilterChip
                      key={s}
                      label={getStatusLabels()[s]}
                      count={leadCounts[s] || 0}
                      isActive={isActive}
                      onClick={() => handleStatusClick(s)}
                      colors={isActive ? colors : null}
                    />
                  );
                });
              })()}
            </div>
          </div>

          {/* Priority Filters */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}>
            <span style={{
              fontSize: 10,
              fontWeight: 600,
              fontFamily: "'Geist Sans', sans-serif",
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: 'var(--color-text-tertiary)',
              flexShrink: 0,
              width: 50,
            }}>Priority</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1 }}>
              <FilterChip
                label="All"
                count={leadCounts.total || 0}
                isActive={activePriorityFilter === 'all'}
                onClick={() => updateFilters({ priority: 'all' })}
              />
              {PRIORITIES.map((p) => {
                const isActive = activePriorityFilter === p;
                const colors = PRIORITY_COLORS[p];
                return (
                  <FilterChip
                    key={p}
                    label={PRIORITY_LABELS[p]}
                    count={priorityCounts[p] || 0}
                    isActive={isActive}
                    onClick={() => handlePriorityClick(p)}
                    colors={isActive ? { bg: colors.text + '1f', color: colors.text } : null}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {leads.length === 0 ? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: 60, gap: 8,
          }}>
            {hasFilters ? (
              <>
                <span style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>
                  No leads match your filters
                </span>
                <button
                  onClick={clearFilters}
                  style={{
                    background: 'none', border: 'none', color: 'var(--color-accent)',
                    fontSize: 13, cursor: 'pointer', fontFamily: "'Geist Sans', sans-serif",
                  }}
                >
                  Clear filters
                </button>
              </>
            ) : (
              <>
                <span style={{ color: 'var(--color-text-secondary)', fontSize: 16 }}>
                  No leads yet
                </span>
                <span style={{ color: 'var(--color-text-tertiary)', fontSize: 13 }}>
                  Add your first lead to get started
                </span>
              </>
            )}
          </div>
        ) : (
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              tableLayout: 'fixed',
            }}
          >
            <colgroup>
              {table.getAllColumns().map((col) => (
                <col
                  key={col.id}
                  style={{
                    width: col.id === 'select' ? 48 :
                           col.id === 'business_name' ? undefined :
                           col.getSize(),
                  }}
                />
              ))}
            </colgroup>
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => {
                    const canSort = header.column.getCanSort() && header.id !== 'select';
                    const sorted = header.column.getIsSorted();
                    return (
                      <th
                        key={header.id}
                        onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                        style={{
                          padding: '10px 16px',
                          textAlign: 'left',
                          fontSize: 10,
                          fontWeight: 600,
                          fontFamily: "'Geist Sans', sans-serif",
                          textTransform: 'uppercase',
                          letterSpacing: '1px',
                          color: 'var(--color-text-tertiary)',
                          cursor: canSort ? 'pointer' : 'default',
                          userSelect: 'none',
                          position: 'sticky',
                          top: 0,
                          background: 'var(--color-bg-surface)',
                          zIndex: 1,
                          borderBottom: '1px solid var(--color-border-subtle)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                          {canSort && (
                            sorted === 'asc' ? <ChevronUp size={12} style={{ color: 'var(--color-text-primary)' }} /> :
                            sorted === 'desc' ? <ChevronDown size={12} style={{ color: 'var(--color-text-primary)' }} /> :
                            <ChevronsUpDown size={12} style={{ opacity: 0.25 }} />
                          )}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => {
                const isSelected = String(selectedLeadId) === row.id;
                return (
                  <tr
                    key={row.id}
                    onClick={() => selectLead(row.original.id)}
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? 'var(--color-accent-muted)' : undefined,
                      borderLeft: isSelected ? '2px solid var(--color-accent)' : '2px solid transparent',
                      transition: 'background-color 100ms ease',
                      opacity: isLoading ? 0.6 : 1,
                      pointerEvents: isLoading ? 'none' : 'auto',
                    }}
                    onMouseEnter={(e) => { if (!isSelected && !isLoading) e.currentTarget.style.background = 'var(--color-bg-elevated)'; }}
                    onMouseLeave={(e) => { if (!isSelected && !isLoading) e.currentTarget.style.background = ''; }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        onClick={cell.column.id === 'select' ? (e) => e.stopPropagation() : undefined}
                        style={{
                          padding: '0 16px',
                          height: 44,
                          borderBottom: '1px solid var(--color-border-subtle)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div
        style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          borderTop: '1px solid var(--color-border-subtle)',
          fontSize: 12,
          fontFamily: "'Geist Sans', sans-serif",
          color: 'var(--color-text-tertiary)',
        }}
      >
        <span>Showing {startRow}–{endRow} of {totalRows}</span>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <PaginationBtn
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage() || isLoading}
          >
            <ChevronLeft size={14} />
          </PaginationBtn>
          {Array.from({ length: Math.min(table.getPageCount(), 5) }, (_, i) => {
            const pageIdx = pageIndex < 3 ? i : pageIndex - 2 + i;
            if (pageIdx >= table.getPageCount()) return null;
            return (
              <PaginationBtn
                key={pageIdx}
                active={pageIndex === pageIdx}
                onClick={() => table.setPageIndex(pageIdx)}
                disabled={isLoading}
              >
                {pageIdx + 1}
              </PaginationBtn>
            );
          })}
          <PaginationBtn
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage() || isLoading}
          >
            <ChevronRight size={14} />
          </PaginationBtn>
        </div>
      </div>

      {/* Bulk Action Bar */}
      <BulkActionBar
        selectedCount={selectedIds.length}
        onStatusChange={handleBulkStatus}
        onPriorityChange={handleBulkPriority}
        onDelete={() => setShowBulkDelete(true)}
        isLoading={isLoading}
      />

      <ConfirmDialog
        isOpen={showBulkDelete}
        title="Delete Selected Leads"
        message={`Are you sure you want to delete ${selectedIds.length} lead${selectedIds.length > 1 ? 's' : ''}? This will also delete all outreach events and reminders for these leads. This cannot be undone.`}
        confirmLabel={isLoading ? 'Deleting...' : 'Delete'}
        destructive
        onConfirm={handleBulkDelete}
        onCancel={() => setShowBulkDelete(false)}
        isLoading={isLoading}
      />
    </div>
  );
}

function PaginationBtn({ children, onClick, disabled, active }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 28,
        height: 28,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 6,
        border: active ? 'none' : '1px solid var(--color-border-subtle)',
        background: active ? 'var(--color-accent)' : 'var(--color-bg-elevated)',
        color: active ? '#06090f' : disabled ? 'var(--color-text-tertiary)' : 'var(--color-text-secondary)',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: 12,
        fontFamily: "'Geist Sans', sans-serif",
        fontWeight: active ? 600 : 400,
        transition: 'background 100ms',
      }}
    >
      {children}
    </button>
  );
}
