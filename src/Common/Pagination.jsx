import { useEffect, useMemo, useState } from "react";
import "./Pagination.css";

const paginationControls = new WeakMap();

export function usePagination(
  items,
  defaultPageSize = 5,
  resetKey = ""
) {
  const [currentPage, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const effectivePageSize =
    pageSize === "all"
      ? Math.max(1, items.length)
      : Number(pageSize);

  const pageCount = Math.max(
    1,
    Math.ceil(items.length / effectivePageSize)
  );

  const page = Math.min(currentPage, pageCount);

  useEffect(() => {
    setPage(1);
  }, [items.length, pageSize, resetKey]);

  useEffect(() => {
    setPageSize(defaultPageSize);
  }, [defaultPageSize]);

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  const pageItems = useMemo(() => {
    return items.slice(
      (page - 1) * effectivePageSize,
      page * effectivePageSize
    );
  }, [items, page, effectivePageSize]);

  paginationControls.set(setPage, {
    pageSize,
    setPageSize
  });

  return {
    page,
    pageCount,
    pageItems,
    setPage,
    pageSize,
    setPageSize
  };
}

export default function Pagination({
  page,
  pageCount,
  setPage,
  itemCount,
  label = "records"
}) {
  const controls = paginationControls.get(setPage);

  const pageSizeOptions = [5, 10, 50, 100];

  if (
    controls &&
    controls.pageSize !== "all" &&
    !pageSizeOptions.includes(controls.pageSize)
  ) {
    pageSizeOptions.push(controls.pageSize);
    pageSizeOptions.sort((a, b) => a - b);
  }

  if (!controls && pageCount <= 1) return null;

  return (
    <nav
      className="admin-pagination"
      aria-label={`${label} pagination`}
    >

      {controls && (
        <label className="admin-page-size">
          <span>Show</span>

          <select
            value={controls.pageSize}
            onChange={(e) => {
              const value = e.target.value;

              controls.setPageSize(
                value === "all" ? "all" : Number(value)
              );

              setPage(1);
            }}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}

            <option value="all">All</option>
          </select>

          <span>entries</span>
        </label>
      )}

      <span>{itemCount} {label}</span>

      <button
        type="button"
        disabled={page <= 1}
        onClick={() => setPage(page - 1)}
      >
        Previous
      </button>

      <strong>
        Page {page} of {pageCount}
      </strong>

      <button
        type="button"
        disabled={page >= pageCount}
        onClick={() => setPage(page + 1)}
      >
        Next
      </button>

    </nav>
  );
}
