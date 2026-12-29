import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Keyboard, Clipboard, Plus } from "lucide-react";

const PRODUCT_COL = 0;
const QTY_COL = 1;
const normalize = (value) => String(value ?? "").trim().toLowerCase();
const productId = (product) => product?.product_id ?? product?.id ?? null;
const productName = (product) => product?.product_name ?? product?.name ?? "";
const productStock = (product) => product?.virtual_stock ?? product?.live_stock ?? "—";

function SheetProductCell({ products, value, onSelect, onGridKeyDown, onPaste, inputRef }) {
  const [term, setTerm] = useState(value || "");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [hasTyped, setHasTyped] = useState(false);
  const wrapperRef = useRef(null);
  const menuRef = useRef(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0, width: 280, upward: false });

  useEffect(() => {
    const next = value || "";
    if (next !== term) {
      setTerm(next);
      setOpen(false);
      setHasTyped(false);
    }
  }, [value]);

  const filtered = useMemo(() => {
    const q = normalize(term);
    if (!q) return [];
    return products.filter((p) => normalize(productName(p)).includes(q) || normalize(productId(p)).includes(q)).slice(0, 12);
  }, [products, term]);

  const updatePosition = useCallback(() => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;
    const upward = window.innerHeight - rect.bottom < 245 && rect.top > window.innerHeight - rect.bottom;
    setMenuPos({ top: upward ? rect.top - 3 : rect.bottom + 2, left: rect.left, width: Math.max(rect.width, 280), upward });
  }, []);

  useEffect(() => {
    if (!open || !hasTyped) return;
    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, hasTyped, updatePosition]);

  useEffect(() => {
    const close = (event) => {
      if (!wrapperRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) {
        setOpen(false);
        setHasTyped(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const choose = (product) => {
    if (!productId(product)) return;
    onSelect(product);
    setTerm(productName(product));
    setOpen(false);
    setHasTyped(false);
  };

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <input
        ref={inputRef}
        value={term}
        onChange={(event) => {
          const next = event.target.value;
          setTerm(next);
          setOpen(Boolean(next.trim()));
          setHasTyped(Boolean(next.trim()));
          onSelect(null, next);
        }}
        onFocus={() => { setOpen(false); setHasTyped(false); }}
        onPaste={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onPaste?.(event);
        }}
        onKeyDown={(event) => {
          if (open && hasTyped && filtered.length) {
            if (event.key === "ArrowDown") { event.preventDefault(); event.stopPropagation(); setHighlight((v) => Math.min(v + 1, filtered.length - 1)); return; }
            if (event.key === "ArrowUp") { event.preventDefault(); event.stopPropagation(); setHighlight((v) => Math.max(v - 1, 0)); return; }
            if (event.key === "Enter" && filtered[highlight]) { event.preventDefault(); event.stopPropagation(); choose(filtered[highlight]); return; }
            if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setOpen(false); setHasTyped(false); return; }
          }
          onGridKeyDown(event);
        }}
        data-sheet-product-cell="true"
        autoComplete="off"
        spellCheck={false}
        className="h-full min-h-[27px] w-full border-0 bg-transparent px-2 text-left text-[11.5px] font-medium text-slate-900 outline-none"
        
      />
      {open && hasTyped && typeof document !== "undefined" && createPortal(
        <div ref={menuRef} style={{ position: "fixed", top: menuPos.upward ? "auto" : `${menuPos.top}px`, bottom: menuPos.upward ? `${window.innerHeight - menuPos.top}px` : "auto", left: `${menuPos.left}px`, width: `${menuPos.width}px`, zIndex: 99999 }} className="max-h-60 overflow-y-auto rounded border border-slate-400 bg-white shadow-xl">
          {filtered.length ? filtered.map((p, index) => (
            <button key={productId(p) ?? index} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choose(p)} className={`flex w-full items-center justify-between gap-3 border-b border-slate-200 px-3 py-1.5 text-left text-[11.5px] last:border-0 ${index === highlight ? "bg-[#d3e3fd] font-semibold text-[#0b57d0]" : "hover:bg-slate-50"}`}>
              <span className="truncate">{productName(p)}</span><span className="shrink-0 font-mono text-[10px] text-slate-500">#{productId(p)}</span>
            </button>
          )) : <div className="px-3 py-2 text-[11px] text-slate-400">No matching product found</div>}
        </div>, document.body
      )}
    </div>
  );
}

export default function OrderItemsInOutTable({ editedItems = [], allProducts = [], handleEditQuantity, onReplaceItem, onRemoveItems, onAddProduct }) {
  const gridRef = useRef(null);
  const cellRefs = useRef({});
  const [selection, setSelection] = useState({ startRow: 0, startCol: 0, endRow: 0, endCol: 0 });
  const [dragging, setDragging] = useState(false);

  const rows = useMemo(() => {
    const count = Math.max(15, editedItems.length + 5);
    return Array.from({ length: count }, (_, index) => editedItems[index] || null);
  }, [editedItems]);

  const setCellRef = (r, c, el) => {
    if (!cellRefs.current[r]) cellRefs.current[r] = {};
    cellRefs.current[r][c] = el;
  };
  const focusCell = (r, c) => {
    const el = cellRefs.current[r]?.[c];
    if (!el) return;
    el.focus();
    if (c === QTY_COL) el.select?.();
  };
  const bounds = useMemo(() => ({ minRow: Math.min(selection.startRow, selection.endRow), maxRow: Math.max(selection.startRow, selection.endRow), minCol: Math.min(selection.startCol, selection.endCol), maxCol: Math.max(selection.startCol, selection.endCol) }), [selection]);
  const selectCell = (r, c) => setSelection({ startRow: r, startCol: c, endRow: r, endCol: c });
  const extendSelection = (r, c) => setSelection((s) => ({ ...s, endRow: r, endCol: c }));
  const selectedClass = (r, c) => {
    if (r < bounds.minRow || r > bounds.maxRow || c < bounds.minCol || c > bounds.maxCol) return "";
    const styles = ["bg-[#eff6ff]"];
    if (r === bounds.minRow) styles.push("before:border-t-2 before:border-t-[#1a73e8]");
    if (r === bounds.maxRow) styles.push("before:border-b-2 before:border-b-[#1a73e8]");
    if (c === bounds.minCol) styles.push("before:border-l-2 before:border-l-[#1a73e8]");
    if (c === bounds.maxCol) styles.push("before:border-r-2 before:border-r-[#1a73e8]");
    return `${styles.join(" ")} relative before:pointer-events-none before:absolute before:inset-[-1px] before:z-20`;
  };

  const resolveProduct = (text) => allProducts.find((p) => normalize(productName(p)) === normalize(text) || normalize(productId(p)) === normalize(text) || (p.sale_names || []).some((name) => normalize(name) === normalize(text))) || null;
  const applyProduct = (rowIndex, product, quantity) => {
    if (!product) return;
    const existing = rows[rowIndex];
    if (existing) onReplaceItem?.(existing.product, product, quantity);
    else onAddProduct?.(product, quantity);
  };

  const clearSelection = useCallback(() => {
    const remove = [];
    const clearQty = [];
    for (let r = bounds.minRow; r <= bounds.maxRow; r++) {
      const item = rows[r];
      if (bounds.minCol <= PRODUCT_COL && bounds.maxCol >= PRODUCT_COL && item) remove.push(item.product);
      if (bounds.minCol <= QTY_COL && bounds.maxCol >= QTY_COL && item && !(bounds.minCol <= PRODUCT_COL && bounds.maxCol >= PRODUCT_COL)) clearQty.push(item.product);
    }
    if (remove.length) onRemoveItems?.(remove);
    if (clearQty.length) clearQty.forEach((id) => handleEditQuantity?.(id, ""));
  }, [bounds, rows, onRemoveItems, handleEditQuantity]);

  const selectedTSV = useCallback(() => {
    const output = [];
    for (let r = bounds.minRow; r <= bounds.maxRow; r++) {
      const item = rows[r];
      const values = [];
      for (let c = bounds.minCol; c <= bounds.maxCol; c++) values.push(c === PRODUCT_COL ? (item?.product_name || "") : (item?.quantity ?? ""));
      output.push(values.join("\t"));
    }
    return output.join("\n");
  }, [bounds, rows]);

  const pasteAt = useCallback((startRow, startCol, raw) => {
    if (!raw) return;
    const pasted = String(raw).replace(/\r/g, "").split("\n");
    while (pasted.length && pasted[pasted.length - 1] === "") pasted.pop();
    pasted.forEach((line, offset) => {
      const r = startRow + offset;
      const values = line.split("\t");
      const item = rows[r];
      if (startCol === PRODUCT_COL) {
        const text = String(values[0] ?? "").trim();
        if (!text) { if (item) onRemoveItems?.([item.product]); return; }
        const product = resolveProduct(text);
        if (product) applyProduct(r, product, values.length > 1 ? String(values[1] ?? "").replace(/\D/g, "") : undefined);
      } else if (item) {
        handleEditQuantity?.(item.product, String(values[0] ?? "").replace(/\D/g, ""));
      }
    });
  }, [rows, allProducts, onRemoveItems, handleEditQuantity]);

  const handleKeyDown = (rowIndex, colIndex, event) => {
    const key = event.key;
    if ((event.ctrlKey || event.metaKey) && ["c", "C", "x", "X", "v", "V"].includes(key)) return;
    if ((event.ctrlKey || event.metaKey) && ["a", "A"].includes(key)) {
      event.preventDefault();
      setSelection({ startRow: 0, startCol: 0, endRow: rows.length - 1, endCol: 1 });
      return;
    }
    if (key === "Backspace" || key === "Delete") {
      if (key === "Backspace" && colIndex === PRODUCT_COL && event.target?.dataset?.sheetProductCell === "true" && bounds.minRow === bounds.maxRow && bounds.minCol === bounds.maxCol) return;
      event.preventDefault(); clearSelection(); return;
    }
    if (event.shiftKey && key.startsWith("Arrow")) {
      event.preventDefault();
      let r = selection.endRow, c = selection.endCol;
      if (key === "ArrowUp") r = Math.max(0, r - 1);
      if (key === "ArrowDown") r = Math.min(rows.length - 1, r + 1);
      if (key === "ArrowLeft") c = Math.max(0, c - 1);
      if (key === "ArrowRight") c = Math.min(1, c + 1);
      extendSelection(r, c); focusCell(r, c); return;
    }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) {
      event.preventDefault();
      const r = key === "ArrowUp" ? Math.max(0, rowIndex - 1) : key === "ArrowDown" ? Math.min(rows.length - 1, rowIndex + 1) : rowIndex;
      const c = key === "ArrowLeft" ? Math.max(0, colIndex - 1) : key === "ArrowRight" ? Math.min(1, colIndex + 1) : colIndex;
      selectCell(r, c); focusCell(r, c); return;
    }
    if (key === "Tab" || key === "Enter") {
      event.preventDefault();
      const c = colIndex + 1 > QTY_COL ? PRODUCT_COL : colIndex + 1;
      const r = c === PRODUCT_COL ? Math.min(rows.length - 1, rowIndex + 1) : rowIndex;
      selectCell(r, c); setTimeout(() => focusCell(r, c), 0);
    }
  };

  useEffect(() => {
    const copy = (event) => {
      if (!gridRef.current?.contains(document.activeElement)) return;
      const value = selectedTSV();
      if (!value) return;
      event.preventDefault(); event.clipboardData?.setData("text/plain", value);
    };
    const paste = (event) => {
      if (!gridRef.current?.contains(document.activeElement)) return;
      if (document.activeElement?.dataset?.sheetProductCell === "true") return;
      event.preventDefault(); pasteAt(selection.startRow, selection.startCol, event.clipboardData?.getData("text/plain"));
    };
    document.addEventListener("copy", copy);
    document.addEventListener("paste", paste);
    return () => { document.removeEventListener("copy", copy); document.removeEventListener("paste", paste); };
  }, [selectedTSV, pasteAt, selection]);

  useEffect(() => {
    const stop = () => setDragging(false);
    document.addEventListener("mouseup", stop);
    return () => document.removeEventListener("mouseup", stop);
  }, []);

  const validCount = editedItems.filter((item) => item.product && Number(item.quantity) > 0).length;
  const totalQty = editedItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  return (
    <section className="rounded-[2px] border-[1.5px] border-[#64748b] bg-white shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b-[1.5px] border-[#64748b] bg-[#e2e8f0] px-3 py-1.5">
        <div className="flex items-center gap-2"><div className="flex h-6 w-6 items-center justify-center rounded bg-[#1769ff] text-white"><Clipboard size={13} /></div><div><div className="text-xs font-extrabold text-slate-900">Order Entry Sheet</div><div className="text-[10px] text-slate-600">InOut-style spreadsheet · Product and Quantity</div></div></div>
        <div className="flex items-center gap-1 text-[10px] text-slate-600"><Keyboard size={12} /> Copy / Paste · Backspace · Arrow keys</div>
      </div>
      <div ref={gridRef} className="max-h-[57vh] w-full overflow-auto select-none">
        <table className="w-full min-w-[600px] border-collapse text-[11.5px]">
          <thead className="sticky top-0 z-30 bg-[#e6ecf2]"><tr className="h-7 text-[10px] font-bold uppercase tracking-wide text-slate-700"><th className="sticky left-0 z-40 w-10 border border-[#94a3b8] bg-[#dde4ec] px-1.5 text-center">#</th><th className="border border-[#94a3b8] px-2.5 text-left">Product / Item Name</th><th className="w-28 border border-[#94a3b8] px-2 text-center">Quantity</th><th className="w-24 border border-[#94a3b8] px-2 text-center">Stock</th></tr></thead>
          <tbody>{rows.map((item, rowIndex) => {
            const rowSelected = rowIndex >= bounds.minRow && rowIndex <= bounds.maxRow;
            return <tr key={item?.product ?? `blank-${rowIndex}`} className="h-[28px]">
              <td onClick={() => selectCell(rowIndex, PRODUCT_COL)} className={`sticky left-0 z-10 cursor-pointer border border-[#94a3b8] text-center text-[10.5px] tabular-nums ${rowSelected ? "bg-[#d3e3fd] font-bold text-[#0b57d0]" : "bg-[#f8fafc] text-slate-500"}`}>{rowIndex + 1}</td>
              <td className={`relative border border-[#94a3b8] p-0 ${selectedClass(rowIndex, PRODUCT_COL) || "bg-white hover:bg-slate-50/70"}`} onMouseDown={(e) => { if (e.shiftKey) extendSelection(rowIndex, PRODUCT_COL); else selectCell(rowIndex, PRODUCT_COL); setDragging(true); }} onMouseEnter={() => { if (dragging) extendSelection(rowIndex, PRODUCT_COL); }}>
                <SheetProductCell products={allProducts} value={item?.product_name || ""} onSelect={(product, typed) => { if (product) applyProduct(rowIndex, product); }} onPaste={(event) => pasteAt(rowIndex, PRODUCT_COL, event.clipboardData?.getData("text/plain"))} onGridKeyDown={(e) => handleKeyDown(rowIndex, PRODUCT_COL, e)} inputRef={(el) => setCellRef(rowIndex, PRODUCT_COL, el)} />
                {bounds.maxRow === rowIndex && bounds.maxCol === PRODUCT_COL && <span className="pointer-events-none absolute -bottom-[3px] -right-[3px] z-30 h-[6px] w-[6px] border border-white bg-[#1a73e8]" />}
              </td>
              <td className={`relative border border-[#94a3b8] p-0 ${selectedClass(rowIndex, QTY_COL) || "bg-white hover:bg-slate-50/70"}`} onMouseDown={(e) => { if (e.shiftKey) extendSelection(rowIndex, QTY_COL); else selectCell(rowIndex, QTY_COL); setDragging(true); }} onMouseEnter={() => { if (dragging) extendSelection(rowIndex, QTY_COL); }}>
                <input ref={(el) => setCellRef(rowIndex, QTY_COL, el)} type="text" inputMode="numeric" value={item?.quantity ?? ""} onChange={(e) => item && handleEditQuantity?.(item.product, e.target.value.replace(/\D/g, ""))} onKeyDown={(e) => handleKeyDown(rowIndex, QTY_COL, e)} autoComplete="off" className="h-full min-h-[27px] w-full border-0 bg-transparent px-2 text-center text-[11.5px] font-bold tabular-nums text-slate-900 outline-none" placeholder="0" />
              </td>
              <td className="border border-[#94a3b8] bg-[#f8fafc] px-2 text-center font-mono text-[10.5px] text-slate-600">{item ? (allProducts.find((p) => String(productId(p)) === String(item.product)) ? productStock(allProducts.find((p) => String(productId(p)) === String(item.product))) : item.ss_virtual_stock ?? "—") : "—"}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#94a3b8] bg-[#e6ecf2] px-3 py-1.5 text-[10.5px] text-slate-700"><div className="flex flex-wrap gap-x-3"><span>Rows: <b>{editedItems.length}</b></span><span>Valid: <b>{validCount}</b></span><span>Total Qty: <b>{totalQty.toLocaleString("en-IN")}</b></span></div><span className="text-slate-500">Select cells, then Ctrl+C / Ctrl+V or Backspace</span></div>
    </section>
  );
}
