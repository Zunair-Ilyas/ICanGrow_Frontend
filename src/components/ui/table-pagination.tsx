import React from 'react';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePagination, UsePaginationReturn } from '@/hooks/usePagination';

interface TablePaginationProps {
  pagination: UsePaginationReturn;
  showPageSize?: boolean;
  pageSizeOptions?: number[];
  className?: string;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  pagination,
  showPageSize = true,
  pageSizeOptions = [10, 20, 50, 100],
  className,
}) => {
  const {
    pagination: state,
    setPage,
    setLimit,
    canGoNext,
    canGoPrev,
    pageNumbers,
  } = pagination;

  if (state.totalPages <= 1) {
    return null;
  }

  return (
    <div className={`flex items-center justify-between space-x-2 py-4 ${className}`}>
      <div className="flex items-center space-x-2">
        {showPageSize && (
          <>
            <p className="ml-4 text-sm font-medium">Rows per page</p>
            <Select
              value={state.limit.toString()}
              onValueChange={(value) => setLimit(parseInt(value))}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                {pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={size.toString()}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <p className="text-sm text-muted-foreground">
          Showing {state.page * state.limit - state.limit + 1} to{' '}
          {Math.min(state.page * state.limit, state.total)} of {state.total} results
        </p>
      </div>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (canGoPrev) {
                  setPage(state.page - 1);
                }
              }}
              className={!canGoPrev ? 'pointer-events-none opacity-50' : ''}
            />
          </PaginationItem>

          {pageNumbers.map((pageNum, index) => {
            const isFirstPage = index === 0 && pageNum > 1;
            const isLastPage = index === pageNumbers.length - 1 && pageNum < state.totalPages;
            const showEllipsisBefore = isFirstPage;
            const showEllipsisAfter = isLastPage;

            return (
              <React.Fragment key={pageNum}>
                {showEllipsisBefore && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}
                
                <PaginationItem>
                  <PaginationLink
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setPage(pageNum);
                    }}
                    isActive={pageNum === state.page}
                  >
                    {pageNum}
                  </PaginationLink>
                </PaginationItem>

                {showEllipsisAfter && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}
              </React.Fragment>
            );
          })}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (canGoNext) {
                  setPage(state.page + 1);
                }
              }}
              className={!canGoNext ? 'pointer-events-none opacity-50' : ''}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
};
