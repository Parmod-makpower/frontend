import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useCachedProducts } from "../../hooks/useCachedProducts";
import { useAuth } from "../../context/AuthContext";
import {
  Plus,
  Save,
  CheckCircle2,
  AlertCircle,
  Keyboard,
  RotateCw,
  ArrowDownToLine,
  ArrowUpFromLine,
  MapPin,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getFGIMS,
  refreshFGIMS,
  postFGIMS,
  rowsOf,
  errorMessage,
} from "../api/fgImsApi";
import { todayISO } from "../components/fgimsUtils";
import { ErrorState } from "../components/FGIMSUI";

const PRODUCT_COL = 0;
const QTY_COL = 1;
const INITIAL_ROWS = 15;

const getProductId = (product) => product?.product_id ?? product?.id ?? null;
const getProductStock = (product) => product?.live_stock ?? product?.id ?? null;
const getProductName = (product) => product?.product_name ?? product?.name ?? "";
const normalize = (value) => String(value ?? "").trim().toLowerCase();
const digitsOnly = (value) => String(value ?? "").replace(/\D/g, "");
const blankLine = () => ({
  key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  product: null,
  query: "",
  quantity: "",
});
const createRows = (count = INITIAL_ROWS) =>
  Array.from({ length: count }, blankLine);
const isFilledRow = (row) =>
  Boolean(row?.product || String(row?.query || "").trim());

const INOUT_DRAFT_KEY = "fgims-inout-draft";
const readInOutDraft = () => {
  try {
    const value = localStorage.getItem(INOUT_DRAFT_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
};

function SheetProductCell({
  products,
  value,
  onSelect,
  onGridKeyDown,
  onPaste,
  inputRef,
}) {
  const [term, setTerm] = useState(value || "");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [hasTyped, setHasTyped] = useState(false);
  const [menuPos, setMenuPos] = useState({
    top: 0,
    left: 0,
    width: 300,
    openUpward: false,
  });
  const wrapperRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const externalValue = value || "";
    if (externalValue === term) return;
    setTerm(externalValue);
    setOpen(false);
    setHasTyped(false);
    setHighlight(0);
  }, [value]);

  const filtered = useMemo(() => {
    const search = normalize(term);
    if (!search) return [];
    return products
      .filter((product) => {
        const name = normalize(getProductName(product));
        const id = normalize(getProductId(product));
        return name.includes(search) || id.includes(search);
      })
      .slice(0, 12);
  }, [products, term]);

  useEffect(() => setHighlight(0), [term]);

  const updateMenuPosition = useCallback(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const menuMaxH = 240;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < menuMaxH && rect.top > spaceBelow;
    setMenuPos({
      top: openUpward ? rect.top - 4 : rect.bottom + 2,
      left: rect.left,
      width: Math.max(rect.width, 280),
      openUpward,
    });
  }, []);

  useEffect(() => {
    if (!open || !hasTyped) return;
    updateMenuPosition();
    window.addEventListener("scroll", updateMenuPosition, true);
    window.addEventListener("resize", updateMenuPosition);
    return () => {
      window.removeEventListener("scroll", updateMenuPosition, true);
      window.removeEventListener("resize", updateMenuPosition);
    };
  }, [open, hasTyped, updateMenuPosition]);

  useEffect(() => {
    const close = (event) => {
      const inWrap = wrapperRef.current?.contains(event.target);
      const inMenu = menuRef.current?.contains(event.target);
      if (!inWrap && !inMenu) {
        setOpen(false);
        setHasTyped(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const choose = (product) => {
    if (!getProductId(product)) return;
    onSelect(product);
    setTerm(getProductName(product));
    setOpen(false);
    setHasTyped(false);
  };

  const handleKeyDown = (event) => {
    if (open && hasTyped && filtered.length) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        event.stopPropagation();
        setHighlight((current) => Math.min(current + 1, filtered.length - 1));
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        event.stopPropagation();
        setHighlight((current) => Math.max(current - 1, 0));
        return;
      }
      if (event.key === "Enter" && filtered[highlight]) {
        event.preventDefault();
        event.stopPropagation();
        choose(filtered[highlight]);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        setHasTyped(false);
        return;
      }
    }
    onGridKeyDown?.(event);
  };

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <input
        ref={inputRef}
        value={term}
        onChange={(event) => {
          const next = event.target.value;
          setTerm(next);
          const shouldOpen = Boolean(next.trim());
          setHasTyped(shouldOpen);
          setOpen(shouldOpen);
          if (shouldOpen) updateMenuPosition();
          onSelect(null, next);
        }}
        onFocus={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        onPaste={(event) => {
          event.stopPropagation();
          onPaste?.(event);
        }}
        data-sheet-product-cell="true"
        autoComplete="off"
        spellCheck={false}
        className="h-full min-h-[27px] w-full rounded-none border-0 bg-transparent px-2 text-left text-[11.5px] font-medium text-slate-900 outline-none"
      />
      {open &&
        hasTyped &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: menuPos.openUpward ? "auto" : `${menuPos.top}px`,
              bottom: menuPos.openUpward
                ? `${window.innerHeight - menuPos.top}px`
                : "auto",
              left: `${menuPos.left}px`,
              width: `${menuPos.width}px`,
              zIndex: 9999,
            }}
            className="max-h-60 overflow-y-auto rounded-[2px] border border-[#64748b] bg-white shadow-2xl"
          >
            {filtered.length ? (
              filtered.map((product, index) => (
                <button
                  key={
                    getProductId(product) ?? `${getProductName(product)}-${index}`
                  }
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(product)}
                  className={`flex w-full items-center justify-between gap-3 border-b border-slate-200 px-3 py-1.5 text-left text-[11.5px] last:border-0 ${
                    index === highlight
                      ? "bg-[#d3e3fd] font-semibold text-[#0b57d0]"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <span className="truncate font-semibold">
                    {getProductName(product)}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-500">
                    #{getProductId(product)}
                  </span>
                </button>
              ))
            ) : (
              <div className="px-3 py-2.5 text-[11px] text-slate-400">
                No matching product found
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

export default function InOutPage() {
  const { user } = useAuth();
  const { data: allProducts = [] } = useCachedProducts();
  const userId = String(user?.user_id || "").trim().toUpperCase();
  const userRole = String(user?.role || user?.user_type || "").toUpperCase();
  const canSelectOut =
    !["DIS0001", "PUR0001","DIS0002"].includes(userId) ||
    userRole === "ADMIN" ||
    userRole === "CRM" ||
    !!user?.is_superuser;

  const initialDraft = useMemo(() => readInOutDraft(), []);

  const [direction, setDirection] = useState(
    !canSelectOut ? "IN" : initialDraft?.direction || "IN"
  );
  useEffect(() => {
    if (!canSelectOut && direction !== "IN") setDirection("IN");
  }, [canSelectOut, direction]);

  const [date, setDate] = useState(initialDraft?.date || todayISO());

  // Received From is NOT persisted in localStorage
  const [received, setReceived] = useState("");
  const [receivedSearch, setReceivedSearch] = useState("");
  const [showReceivedOptions, setShowReceivedOptions] = useState(false);
  const [receivedHighlight, setReceivedHighlight] = useState(0);
  const [receivedOptions, setReceivedOptions] = useState([]);
  const [newReceivedName, setNewReceivedName] = useState("");

  const [lines, setLines] = useState(() =>
    initialDraft?.lines?.length ? initialDraft.lines : createRows()
  );
  const [saving, setSaving] = useState(false);
  const [addingReceived, setAddingReceived] = useState(false);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState({
    startRow: 0,
    startCol: 0,
    endRow: 0,
    endCol: 0,
  });
  const [isDragging, setIsDragging] = useState(false);

  const gridRef = useRef(null);
  const cellRefs = useRef({});
  const receivedWrapRef = useRef(null);
  const skipDraftSaveRef = useRef(false);

  const setCellRef = (rowIndex, colIndex, element) => {
    if (!cellRefs.current[rowIndex]) cellRefs.current[rowIndex] = {};
    cellRefs.current[rowIndex][colIndex] = element;
  };

  const focusCell = (rowIndex, colIndex) => {
    if (rowIndex < 0 || colIndex < 0 || colIndex > QTY_COL) return;
    const element = cellRefs.current[rowIndex]?.[colIndex];
    if (!element) return;
    element.focus();
    if (typeof element.select === "function" && colIndex === PRODUCT_COL) {
      element.select();
    }
  };

  const normalizeSelection = (current) => ({
    minRow: Math.min(current.startRow, current.endRow),
    maxRow: Math.max(current.startRow, current.endRow),
    minCol: Math.min(current.startCol, current.endCol),
    maxCol: Math.max(current.startCol, current.endCol),
  });

  const selBounds = useMemo(() => normalizeSelection(selection), [selection]);

  const selectSingleCell = (row, col) =>
    setSelection({ startRow: row, startCol: col, endRow: row, endCol: col });
  const extendSelection = (row, col) =>
    setSelection((current) => ({ ...current, endRow: row, endCol: col }));

  // Google Sheets style single outer border for the selected range
  const getCellSelectionStyle = (row, col) => {
    const { minRow, maxRow, minCol, maxCol } = selBounds;
    const selected =
      row >= minRow && row <= maxRow && col >= minCol && col <= maxCol;
    if (!selected) return "";

    const styles = ["bg-[#eff6ff]"];
    if (row === minRow)
      styles.push("before:border-t-2 before:border-t-[#1a73e8]");
    if (row === maxRow)
      styles.push("before:border-b-2 before:border-b-[#1a73e8]");
    if (col === minCol)
      styles.push("before:border-l-2 before:border-l-[#1a73e8]");
    if (col === maxCol)
      styles.push("before:border-r-2 before:border-r-[#1a73e8]");

    return `${styles.join(
      " "
    )} before:pointer-events-none before:absolute before:inset-[-1px] before:z-20`;
  };

  const isFillHandleCell = (row, col) =>
    row === selBounds.maxRow && col === selBounds.maxCol;

  const isRowInSelection = (row) =>
    row >= selBounds.minRow && row <= selBounds.maxRow;

  const load = useCallback(async (force = false) => {
    setError("");
    try {
      const response = await (force ? refreshFGIMS : getFGIMS)("receivedFrom");
      setReceivedOptions(rowsOf(response));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Draft persistence excludes `received` intentionally
  useEffect(() => {
    if (skipDraftSaveRef.current) {
      skipDraftSaveRef.current = false;
      localStorage.removeItem(INOUT_DRAFT_KEY);
      return;
    }
    localStorage.setItem(
      INOUT_DRAFT_KEY,
      JSON.stringify({ direction, date, lines })
    );
  }, [direction, date, lines]);

  useEffect(() => {
    const timer = setTimeout(() => {
      selectSingleCell(0, PRODUCT_COL);
      focusCell(0, PRODUCT_COL);
    }, 80);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const stopDragging = () => setIsDragging(false);
    document.addEventListener("mouseup", stopDragging);
    return () => document.removeEventListener("mouseup", stopDragging);
  }, []);

  useEffect(() => {
    const closeReceived = (event) => {
      if (
        receivedWrapRef.current &&
        !receivedWrapRef.current.contains(event.target)
      ) {
        setShowReceivedOptions(false);
      }
    };
    document.addEventListener("mousedown", closeReceived);
    return () => document.removeEventListener("mousedown", closeReceived);
  }, []);

  const updateLine = (rowIndex, patch) => {
    setLines((current) =>
      current.map((line, index) =>
        index === rowIndex ? { ...line, ...patch } : line
      )
    );
  };

  const selectProduct = (rowIndex, product) => {
    if (!product) return;
    updateLine(rowIndex, { product, query: getProductName(product) });
    setTimeout(() => {
      selectSingleCell(rowIndex, QTY_COL);
      focusCell(rowIndex, QTY_COL);
    }, 0);
  };

  const clearSelectedCells = useCallback(() => {
    const s = normalizeSelection(selection);
    setLines((current) =>
      current.map((line, rowIndex) => {
        if (rowIndex < s.minRow || rowIndex > s.maxRow) return line;
        const next = { ...line };
        if (s.minCol <= PRODUCT_COL && s.maxCol >= PRODUCT_COL) {
          next.product = null;
          next.query = "";
        }
        if (s.minCol <= QTY_COL && s.maxCol >= QTY_COL) next.quantity = "";
        return next;
      })
    );
  }, [selection]);

  const getBoundaryRow = (rowIndex, directionName) => {
    let target = rowIndex;
    if (directionName === "up") {
      while (target > 0 && isFilledRow(lines[target - 1])) target--;
    } else {
      while (target < lines.length - 1 && isFilledRow(lines[target + 1]))
        target++;
    }
    return target;
  };

  const handleGridKeyDown = (rowIndex, colIndex, event) => {
    const { key } = event;
    if ((event.ctrlKey || event.metaKey) && ["c", "C", "v", "V"].includes(key))
      return;

    if ((event.ctrlKey || event.metaKey) && ["a", "A"].includes(key)) {
      event.preventDefault();
      event.stopPropagation();
      setSelection({
        startRow: 0,
        startCol: PRODUCT_COL,
        endRow: Math.max(lines.length - 1, 0),
        endCol: QTY_COL,
      });
      return;
    }

    if (key === "Delete" || key === "Backspace") {
      const active = document.activeElement;
      const s = normalizeSelection(selection);
      const hasRange = s.minRow !== s.maxRow || s.minCol !== s.maxCol;
      if (
        key === "Backspace" &&
        active?.dataset?.sheetProductCell === "true" &&
        !hasRange
      )
        return;
      event.preventDefault();
      clearSelectedCells();
      return;
    }

    if (
      (event.ctrlKey || event.metaKey) &&
      event.shiftKey &&
      key.startsWith("Arrow")
    ) {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key))
        return;
      event.preventDefault();
      let nextRow = selection.endRow;
      let nextCol = selection.endCol;
      if (key === "ArrowUp") nextRow = getBoundaryRow(selection.endRow, "up");
      if (key === "ArrowDown")
        nextRow = getBoundaryRow(selection.endRow, "down");
      if (key === "ArrowLeft") nextCol = PRODUCT_COL;
      if (key === "ArrowRight") nextCol = QTY_COL;
      extendSelection(nextRow, nextCol);
      focusCell(nextRow, nextCol);
      return;
    }

    if (
      event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      key.startsWith("Arrow")
    ) {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key))
        return;
      event.preventDefault();
      let nextRow = selection.endRow;
      let nextCol = selection.endCol;
      if (key === "ArrowUp") nextRow = Math.max(0, nextRow - 1);
      if (key === "ArrowDown")
        nextRow = Math.min(lines.length - 1, nextRow + 1);
      if (key === "ArrowLeft") nextCol = Math.max(PRODUCT_COL, nextCol - 1);
      if (key === "ArrowRight") nextCol = Math.min(QTY_COL, nextCol + 1);
      extendSelection(nextRow, nextCol);
      focusCell(nextRow, nextCol);
      return;
    }

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) {
      event.preventDefault();
      let nextRow = rowIndex;
      let nextCol = colIndex;
      if (key === "ArrowUp") nextRow = Math.max(0, rowIndex - 1);
      if (key === "ArrowDown")
        nextRow = Math.min(lines.length - 1, rowIndex + 1);
      if (key === "ArrowLeft") nextCol = Math.max(PRODUCT_COL, colIndex - 1);
      if (key === "ArrowRight") nextCol = Math.min(QTY_COL, colIndex + 1);
      selectSingleCell(nextRow, nextCol);
      focusCell(nextRow, nextCol);
      return;
    }

    if (key === "Tab" || key === "Enter") {
      event.preventDefault();
      let nextRow = rowIndex;
      let nextCol = colIndex + 1;
      if (nextCol > QTY_COL) {
        nextCol = PRODUCT_COL;
        nextRow += 1;
      }
      if (nextRow >= lines.length) {
        setLines((current) => [...current, blankLine()]);
      }
      selectSingleCell(nextRow, nextCol);
      setTimeout(() => focusCell(nextRow, nextCol), 0);
    }
  };

  const buildSelectedTSV = useCallback(() => {
    const s = normalizeSelection(selection);
    const output = [];
    for (let row = s.minRow; row <= s.maxRow; row++) {
      const values = [];
      for (let col = s.minCol; col <= s.maxCol; col++) {
        values.push(
          col === PRODUCT_COL
            ? lines[row]?.query || getProductName(lines[row]?.product)
            : lines[row]?.quantity || ""
        );
      }
      output.push(values.join("\t"));
    }
    return output.join("\n");
  }, [lines, selection]);

  const handleClipboardPaste = useCallback(
    (startRow, startCol, clipboardText) => {
      if (!clipboardText) return;
      const text = String(clipboardText).replace(/\r/g, "");
      const pastedRows = text.split("\n");
      while (pastedRows.length && pastedRows[pastedRows.length - 1] === "")
        pastedRows.pop();
      if (!pastedRows.length) return;

      setLines((current) => {
        const updated = current.map((line) => ({ ...line }));
        const required = startRow + pastedRows.length;
        while (updated.length < required) updated.push(blankLine());

        pastedRows.forEach((lineText, rowOffset) => {
          const rowIndex = startRow + rowOffset;
          lineText.split("\t").forEach((rawValue, colOffset) => {
            const col = startCol + colOffset;
            if (col > QTY_COL) return;
            const value = rawValue.trim();
            if (col === PRODUCT_COL) {
              if (!value) {
                updated[rowIndex].product = null;
                updated[rowIndex].query = "";
                return;
              }
              const product = allProducts.find(
                (item) =>
                  normalize(getProductName(item)) === normalize(value) ||
                  normalize(getProductId(item)) === normalize(value)
              );
              updated[rowIndex].product = product || null;
              updated[rowIndex].query = product ? getProductName(product) : value;
            } else {
              updated[rowIndex].quantity = digitsOnly(value);
            }
          });
        });
        return updated;
      });

      const maxColumns = Math.max(
        ...pastedRows.map((line) => line.split("\t").length)
      );
      const endRow = startRow + pastedRows.length - 1;
      const endCol = Math.min(QTY_COL, startCol + maxColumns - 1);
      setSelection({ startRow, startCol, endRow, endCol });
      setTimeout(() => focusCell(startRow, startCol), 0);
    },
    [allProducts]
  );

  useEffect(() => {
    const handleCopy = (event) => {
      if (!gridRef.current?.contains(document.activeElement)) return;
      const text = buildSelectedTSV();
      if (!text) return;
      event.preventDefault();
      event.clipboardData?.setData("text/plain", text);
    };
    const handlePaste = (event) => {
      if (!gridRef.current?.contains(document.activeElement)) return;
      if (document.activeElement?.dataset?.sheetProductCell === "true") return;
      event.preventDefault();
      handleClipboardPaste(
        selection.startRow,
        selection.startCol,
        event.clipboardData?.getData("text/plain")
      );
    };
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", handlePaste);
    return () => {
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);
    };
  }, [buildSelectedTSV, handleClipboardPaste, selection]);

  const validLines = lines.filter(
    (line) => line.product || line.quantity || line.query.trim()
  );
  const validItems = lines.filter(
    (line) =>
      line.product &&
      Number.isInteger(Number(line.quantity)) &&
      Number(line.quantity) > 0
  );
  const totalQuantity = validItems.reduce(
    (sum, line) => sum + Number(line.quantity || 0),
    0
  );
  const formReady = Boolean(
    received.trim() &&
      validItems.length > 0 &&
      validItems.length === validLines.length
  );

  const filteredReceivedOptions = receivedOptions
    .filter((item) => normalize(item.name).includes(normalize(receivedSearch)))
    .slice(0, 12);

  const chooseReceived = (name) => {
    setReceived(name);
    setReceivedSearch(name);
    setShowReceivedOptions(false);
    setReceivedHighlight(0);
  };

  const addReceived = async () => {
    const name = newReceivedName.trim();
    if (!name) return toast.error("Enter a location name in the last row.");
    const existing = receivedOptions.find(
      (item) => normalize(item.name) === normalize(name)
    );
    if (existing) {
      chooseReceived(existing.name);
      setNewReceivedName("");
      return toast("This location is already in the list.");
    }
    setAddingReceived(true);
    try {
      await postFGIMS("receivedFrom", { name });
      const fresh = await refreshFGIMS("receivedFrom");
      const options = rowsOf(fresh);
      setReceivedOptions(options);
      const saved = options.find(
        (item) => normalize(item.name) === normalize(name)
      );
      chooseReceived(saved?.name || name);
      setNewReceivedName("");
      toast.success("Location saved and list refreshed.");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setAddingReceived(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validLines.length) return toast.error("Select at least one product.");
    if (validItems.length !== validLines.length) {
      return toast.error(
        "Each used row needs a valid product and a positive whole quantity."
      );
    }
    if (!received.trim())
      return toast.error("Enter Received From / Location.");

    setSaving(true);
    try {
      await postFGIMS("inout", {
        transaction_date: date,
        direction,
        received_from: received.trim(),
        items: validItems.map((line) => ({
          product: getProductId(line.product),
          quantity: Number(line.quantity),
        })),
      });
      toast.success(`${validItems.length} ${direction} entries saved successfully.`);
      skipDraftSaveRef.current = true;
      setReceived("");
      setReceivedSearch("");
      setDate(todayISO());
      setDirection("IN");
      setLines(createRows());
      setSelection({ startRow: 0, startCol: 0, endRow: 0, endCol: 0 });
      await load(true);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2.5 pb-6 sm:p-0">
      {error && <ErrorState error={error} onRetry={() => load(true)} />}

      <form onSubmit={submit} className="space-y-2.5">
        <div className="grid min-w-0 grid-cols-1 items-start gap-2.5 xl:grid-cols-[minmax(0,1fr)_248px]">
          {/* MAIN GOOGLE-SHEET STYLE ENTRY TABLE */}
          <section className="rounded-[2px] border-[1.5px] border-[#64748b] bg-white shadow-2xs">
            {/* Sheet Header */}
            <div className="flex items-center gap-2 border-b-[1.5px] border-[#64748b] bg-[#e2e8f0] px-3 py-1.5">
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-[2px] text-white ${
                  direction === "IN" ? "bg-[#059669]" : "bg-[#e11d48]"
                }`}
              >
                {direction === "IN" ? (
                  <ArrowDownToLine size={13} />
                ) : (
                  <ArrowUpFromLine size={13} />
                )}
              </div>
              <div>
                <div className="text-xs font-extrabold tracking-tight text-slate-900">
                  IN / OUT Entry Sheet
                </div>
                <div className="text-[10px] text-slate-600">
                  Compact Google Sheets layout · Range outer border only
                </div>
              </div>
            </div>

            {/* FIXED-HEIGHT SCROLLABLE ROWS */}
            <div
              ref={gridRef}
              className="max-h-[63vh] w-full overflow-auto select-none"
            >
              <table className="w-full min-w-[640px] border-collapse text-[11.5px]">
                <thead className="sticky top-0 z-30 bg-[#e6ecf2]">
                  <tr className="h-7 text-[10px] font-bold uppercase tracking-wide text-slate-700">
                    <th className="sticky left-0 z-40 w-10 border border-[#94a3b8] bg-[#dde4ec] px-1.5 text-center">
                      #
                    </th>
                    <th className="border border-[#94a3b8] px-2.5 text-left">
                      Product / Item Name
                    </th>
                    <th className="w-28 border border-[#94a3b8] px-2 text-center">
                      Quantity
                    </th>
                    <th className="w-24 border border-[#94a3b8] px-2 text-center">
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, rowIndex) => {
                    const rowActive = isRowInSelection(rowIndex);
                    const productSelClass = getCellSelectionStyle(
                      rowIndex,
                      PRODUCT_COL
                    );
                    const qtySelClass = getCellSelectionStyle(rowIndex, QTY_COL);

                    return (
                      <tr key={line.key} className="h-[28px]">
                        <td
                          onClick={() => selectSingleCell(rowIndex, PRODUCT_COL)}
                          className={`sticky left-0 z-10 cursor-pointer border border-[#94a3b8] text-center text-[10.5px] tabular-nums ${
                            rowActive
                              ? "bg-[#d3e3fd] font-bold text-[#0b57d0]"
                              : "bg-[#f8fafc] font-medium text-slate-500 hover:bg-slate-100"
                          }`}
                        >
                          {rowIndex + 1}
                        </td>

                        <td
                          className={`relative border border-[#94a3b8] p-0 ${
                            productSelClass || "bg-white hover:bg-slate-50/70"
                          }`}
                          onMouseDown={(event) => {
                            if (event.shiftKey)
                              extendSelection(rowIndex, PRODUCT_COL);
                            else selectSingleCell(rowIndex, PRODUCT_COL);
                            setIsDragging(true);
                          }}
                          onMouseEnter={() => {
                            if (isDragging)
                              extendSelection(rowIndex, PRODUCT_COL);
                          }}
                        >
                          <SheetProductCell
                            products={allProducts}
                            value={line.query || getProductName(line.product)}
                            onSelect={(product, typedValue) => {
                              if (product) selectProduct(rowIndex, product);
                              else if (typedValue !== undefined)
                                updateLine(rowIndex, {
                                  product: null,
                                  query: typedValue,
                                });
                            }}
                            onGridKeyDown={(event) =>
                              handleGridKeyDown(rowIndex, PRODUCT_COL, event)
                            }
                            onPaste={(event) => {
                              event.preventDefault();
                              handleClipboardPaste(
                                rowIndex,
                                PRODUCT_COL,
                                event.clipboardData?.getData("text/plain")
                              );
                            }}
                            inputRef={(element) =>
                              setCellRef(rowIndex, PRODUCT_COL, element)
                            }
                          />
                          {isFillHandleCell(rowIndex, PRODUCT_COL) && (
                            <span className="pointer-events-none absolute -bottom-[3px] -right-[3px] z-30 h-[6px] w-[6px] border border-white bg-[#1a73e8]" />
                          )}
                        </td>

                        <td
                          className={`relative border border-[#94a3b8] p-0 ${
                            qtySelClass || "bg-white hover:bg-slate-50/70"
                          }`}
                          onMouseDown={(event) => {
                            if (event.shiftKey)
                              extendSelection(rowIndex, QTY_COL);
                            else selectSingleCell(rowIndex, QTY_COL);
                            setIsDragging(true);
                          }}
                          onMouseEnter={() => {
                            if (isDragging) extendSelection(rowIndex, QTY_COL);
                          }}
                        >
                          <input
                            ref={(element) =>
                              setCellRef(rowIndex, QTY_COL, element)
                            }
                            type="text"
                            inputMode="numeric"
                            value={line.quantity}
                            onChange={(event) =>
                              updateLine(rowIndex, {
                                quantity: digitsOnly(event.target.value),
                              })
                            }
                            onKeyDown={(event) =>
                              handleGridKeyDown(rowIndex, QTY_COL, event)
                            }
                            autoComplete="off"
                            className="h-full min-h-[27px] w-full rounded-none border-0 bg-transparent px-2 text-center text-[11.5px] font-bold tabular-nums text-slate-900 outline-none"
                            placeholder="0"
                          />
                          {isFillHandleCell(rowIndex, QTY_COL) && (
                            <span className="pointer-events-none absolute -bottom-[3px] -right-[3px] z-30 h-[6px] w-[6px] border border-white bg-[#1a73e8]" />
                          )}
                        </td>

                        <td className="border border-[#94a3b8] bg-[#f8fafc] px-2 text-center font-mono text-[10.5px] text-slate-600">
                          {getProductStock(line.product) ?? "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Compact Stats Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#94a3b8] bg-[#e6ecf2] px-3 py-1.5 text-[10.5px] text-slate-700">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span>
                  Rows: <b>{lines.length}</b>
                </span>
                <span>
                  Valid: <b>{validItems.length}</b>
                </span>
                <span>
                  Total Qty: <b>{totalQuantity.toLocaleString("en-IN")}</b>
                </span>
              </div>
              <div className="inline-flex items-center gap-1 text-[10.5px] font-bold">
                {formReady ? (
                  <>
                    <CheckCircle2 size={13} className="text-[#047857]" />
                    <span className="text-[#047857]">Ready to save</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={13} className="text-amber-600" />
                    <span className="text-slate-700">
                      {!validItems.length
                        ? "Add product & qty"
                        : !received.trim()
                        ? "Select Received From"
                        : "Fix invalid rows"}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* COMPACT SINGLE-ROW FOOTER */}
            <div className="grid grid-cols-1 items-end gap-2 border-t-[1.5px] border-[#64748b] bg-white px-3 py-2 sm:grid-cols-2 lg:grid-cols-[116px_132px_minmax(0,1fr)_auto]">
              <label className="block">
                <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-wide text-slate-600">
                  Type
                </span>
                <select
                  value={direction}
                  disabled={!canSelectOut}
                  onChange={(e) => setDirection(e.target.value)}
                  className={`h-[30px] w-full cursor-pointer rounded-[2px] border border-[#64748b] px-2 text-[11px] font-bold outline-none disabled:cursor-not-allowed disabled:opacity-75 ${
                    direction === "IN"
                      ? "bg-[#ecfdf5] text-[#065f46]"
                      : "bg-[#fff1f2] text-[#9f1239]"
                  }`}
                >
                  <option value="IN">↓ Stock IN</option>
                  {canSelectOut && <option value="OUT">↑ Stock OUT</option>}
                </select>
              </label>

              <label className="block">
                <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-wide text-slate-600">
                  Date
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="h-[30px] w-full rounded-[2px] border border-[#64748b] bg-white px-2 text-[11px] font-semibold text-slate-900 outline-none focus:border-[#1a73e8]"
                />
              </label>

              <div ref={receivedWrapRef} className="relative block">
                <span className="mb-0.5 block text-[9px] font-bold uppercase tracking-wide text-slate-600">
                  Received From
                </span>
                <div className="relative">
                  <Search
                    size={12}
                    className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    value={receivedSearch}
                    onFocus={() => setShowReceivedOptions(true)}
                    onChange={(event) => {
                      setReceivedSearch(event.target.value);
                      setReceived("");
                      setShowReceivedOptions(true);
                      setReceivedHighlight(0);
                    }}
                    onKeyDown={(event) => {
                      if (
                        event.key === "ArrowDown" &&
                        filteredReceivedOptions.length
                      ) {
                        event.preventDefault();
                        setReceivedHighlight((v) =>
                          Math.min(v + 1, filteredReceivedOptions.length - 1)
                        );
                      } else if (
                        event.key === "ArrowUp" &&
                        filteredReceivedOptions.length
                      ) {
                        event.preventDefault();
                        setReceivedHighlight((v) => Math.max(0, v - 1));
                      } else if (
                        event.key === "Enter" &&
                        showReceivedOptions &&
                        filteredReceivedOptions[receivedHighlight]
                      ) {
                        event.preventDefault();
                        chooseReceived(
                          filteredReceivedOptions[receivedHighlight].name
                        );
                      } else if (event.key === "Escape") {
                        setShowReceivedOptions(false);
                      }
                    }}
                    placeholder="Search location..."
                    autoComplete="off"
                    className="h-[30px] w-full rounded-[2px] border border-[#64748b] bg-white pl-7 pr-2 text-[11px] font-semibold text-slate-900 outline-none focus:border-[#1a73e8]"
                  />
                </div>

                {showReceivedOptions && (
                  <div className="absolute bottom-full left-0 right-0 z-[150] mb-1 max-h-52 overflow-y-auto rounded-[2px] border border-[#64748b] bg-white shadow-xl">
                    {filteredReceivedOptions.length ? (
                      filteredReceivedOptions.map((item, index) => (
                        <button
                          type="button"
                          key={item.id ?? item.name}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => chooseReceived(item.name)}
                          className={`block w-full border-b border-slate-200 px-2.5 py-1.5 text-left text-[11px] last:border-0 ${
                            index === receivedHighlight
                              ? "bg-[#d3e3fd] font-bold text-[#0b57d0]"
                              : "text-slate-800 hover:bg-slate-50"
                          }`}
                        >
                          {item.name}
                        </button>
                      ))
                    ) : (
                      <div className="px-2.5 py-2 text-[11px] text-slate-400">
                        No matching location found
                      </div>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={saving || !formReady}
                className={`inline-flex h-[30px] min-w-[136px] items-center justify-center gap-1.5 rounded-[2px] px-3.5 text-[11px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  direction === "IN"
                    ? "bg-[#059669] hover:bg-[#047857]"
                    : "bg-[#e11d48] hover:bg-[#be123c]"
                }`}
              >
                {saving ? (
                  <RotateCw size={13} className="animate-spin" />
                ) : (
                  <Save size={13} />
                )}
                {saving ? "Saving..." : `Save Stock ${direction}`}
              </button>
            </div>

            {/* Shortcuts Strip */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 border-t border-slate-300 bg-[#f8fafc] px-3 py-1 text-[9.5px] text-slate-600">
              <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                <Keyboard size={10} /> Shortcuts:
              </span>
              <span>↑↓←→ Navigate</span>
              <span>Shift+Arrow Select</span>
              <span>Ctrl+A All</span>
              <span>Ctrl+C/V Copy &amp; Paste</span>
              <span>Delete Clear</span>
              <span>Enter/Tab Next</span>
            </div>
          </section>

          {/* RIGHT SIDE: ONLY LOCATION / RECEIVED FROM LIST */}
          <aside>
            <section className="overflow-hidden rounded-[2px] border-[1.5px] border-[#64748b] bg-white shadow-2xs">
              <div className="flex items-center justify-between border-b-[1.5px] border-[#64748b] bg-[#e2e8f0] px-2.5 py-1.5">
                <div className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-slate-700" />
                  <div className="text-[11px] font-extrabold text-slate-900">
                    Location 
                  </div>
                </div>
                <span className="rounded-[2px] border border-[#94a3b8] bg-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-700">
                  {receivedOptions.length}
                </span>
              </div>

              <div className="h-[62vh] overflow-y-auto">
                <table className="w-full border-collapse text-[11px]">
                  <thead className="sticky top-0 z-10 bg-[#e6ecf2]">
                    <tr className="h-7 text-[9.5px] font-bold uppercase tracking-wide text-slate-700">
                      <th className="w-8 border border-[#94a3b8] px-1 text-center">
                        #
                      </th>
                      <th className="border border-[#94a3b8] px-2 text-left">
                        Location
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {receivedOptions.map((item, index) => (
                      <tr
                        key={item.id ?? item.name}
                        className={`h-[28px] cursor-pointer ${
                          received === item.name
                            ? "bg-[#ecfdf5] font-bold text-[#065f46]"
                            : "text-slate-800 hover:bg-slate-50"
                        }`}
                        onClick={() => chooseReceived(item.name)}
                      >
                        <td className="border border-[#94a3b8] bg-[#f8fafc] px-1 text-center text-[10px] text-slate-500">
                          {index + 1}
                        </td>
                        <td className="border border-[#94a3b8] px-2 text-[11px]">
                          {item.name}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center border-t-[1.5px] border-[#64748b] bg-[#fef3c7]">
                <input
                  value={newReceivedName}
                  onChange={(event) => setNewReceivedName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addReceived();
                    }
                  }}
                  placeholder="Add new location..."
                  className="h-[30px] min-w-0 flex-1 bg-transparent px-2.5 text-[11px] text-slate-900 outline-none placeholder:text-[#78350f]/70 focus:bg-white"
                />
                <button
                  type="button"
                  onClick={addReceived}
                  disabled={addingReceived || !newReceivedName.trim()}
                  title="Save location"
                  className="flex h-[30px] w-[30px] shrink-0 items-center justify-center border-l border-[#94a3b8] bg-[#fbbf24] text-slate-900 hover:bg-[#f59e0b] disabled:opacity-40"
                >
                  {addingReceived ? (
                    <RotateCw size={12} className="animate-spin" />
                  ) : (
                    <Plus size={13} />
                  )}
                </button>
              </div>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}



