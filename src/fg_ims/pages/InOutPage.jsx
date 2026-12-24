// import React, {
//   useCallback,
//   useEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";
// import { useCachedProducts } from "../../hooks/useCachedProducts";
// import {
//   Plus,
//   Eraser,
//   Save,
//   CheckCircle2,
//   AlertCircle,
//   ArrowDownToLine,
//   ArrowUpFromLine,
//   Keyboard,
//   RotateCw,
//   Package,
// } from "lucide-react";
// import toast from "react-hot-toast";
// import {
//   getFGIMS,
//   refreshFGIMS,
//   postFGIMS,
//   rowsOf,
//   errorMessage,
// } from "../api/fgImsApi";
// import { todayISO } from "../components/fgimsUtils";
// import { PageTitle, ErrorState } from "../components/FGIMSUI";

// const PRODUCT_COL = 0;
// const QTY_COL = 1;
// const INITIAL_ROWS = 12;

// const getProductId = (product) => product?.product_id ?? product?.id ?? null;
// const getProductStock = (product) => product?.live_stock ?? product?.id ?? null;
// const getProductName = (product) => product?.product_name ?? product?.name ?? "";
// const normalize = (value) => String(value ?? "").trim().toLowerCase();
// const digitsOnly = (value) => String(value ?? "").replace(/\D/g, "");
// const blankLine = () => ({
//   key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
//   product: null,
//   query: "",
//   quantity: "",
// });
// const createRows = (count = INITIAL_ROWS) =>
//   Array.from({ length: count }, blankLine);
// const isFilledRow = (row) => Boolean(row?.product || String(row?.query || "").trim());

// function SheetProductCell({
//   products,
//   value,
//   onSelect,
//   onGridKeyDown,
//   onPaste,
//   inputRef,
// }) {
//   const [term, setTerm] = useState(value || "");
//   const [open, setOpen] = useState(false);
//   const [highlight, setHighlight] = useState(0);
//   const [hasTyped, setHasTyped] = useState(false);
//   const wrapperRef = useRef(null);

//   useEffect(() => {
//     const externalValue = value || "";
//     if (externalValue === term) return;
//     setTerm(externalValue);
//     setOpen(false);
//     setHasTyped(false);
//     setHighlight(0);
//   }, [value]);

//   const filtered = useMemo(() => {
//     const search = normalize(term);
//     if (!search) return [];
//     return products.filter((product) => {
//       const name = normalize(getProductName(product));
//       const id = normalize(getProductId(product));
//       return name.includes(search) || id.includes(search);
//     }).slice(0, 12);
//   }, [products, term]);

//   useEffect(() => setHighlight(0), [term]);

//   useEffect(() => {
//     const close = (event) => {
//       if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
//         setOpen(false);
//         setHasTyped(false);
//       }
//     };
//     document.addEventListener("mousedown", close);
//     return () => document.removeEventListener("mousedown", close);
//   }, []);

//   const choose = (product) => {
//     if (!getProductId(product)) return;
//     onSelect(product);
//     setTerm(getProductName(product));
//     setOpen(false);
//     setHasTyped(false);
//   };

//   const handleKeyDown = (event) => {
//     if (open && hasTyped && filtered.length) {
//       if (event.key === "ArrowDown") {
//         event.preventDefault();
//         event.stopPropagation();
//         setHighlight((current) => Math.min(current + 1, filtered.length - 1));
//         return;
//       }
//       if (event.key === "ArrowUp") {
//         event.preventDefault();
//         event.stopPropagation();
//         setHighlight((current) => Math.max(current - 1, 0));
//         return;
//       }
//       if (event.key === "Enter" && filtered[highlight]) {
//         event.preventDefault();
//         event.stopPropagation();
//         choose(filtered[highlight]);
//         return;
//       }
//       if (event.key === "Escape") {
//         event.preventDefault();
//         event.stopPropagation();
//         setOpen(false);
//         setHasTyped(false);
//         return;
//       }
//     }
//     onGridKeyDown?.(event);
//   };

//   return (
//     <div ref={wrapperRef} className="relative h-full w-full">
//       <input
//         ref={inputRef}
//         value={term}
//         onChange={(event) => {
//           const next = event.target.value;
//           setTerm(next);
//           setHasTyped(Boolean(next.trim()));
//           setOpen(Boolean(next.trim()));
//           onSelect(null, next);
//         }}
//         onFocus={() => setOpen(false)}
//         onKeyDown={handleKeyDown}
//         onPaste={(event) => {
//           event.stopPropagation();
//           onPaste?.(event);
//         }}
//         data-sheet-product-cell="true"
//         autoComplete="off"
//         spellCheck={false}
//         className="h-full min-h-[35px] w-full rounded-none border border-transparent bg-transparent px-2.5 text-left text-xs font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
//       />
//       {open && hasTyped && (
//         <div className="absolute left-0 top-full z-[100] max-h-64 w-full min-w-[280px] overflow-y-auto border border-slate-300 bg-white shadow-xl">
//           {filtered.length ? filtered.map((product, index) => (
//             <button
//               key={getProductId(product) ?? `${getProductName(product)}-${index}`}
//               type="button"
//               onMouseDown={(event) => event.preventDefault()}
//               onClick={() => choose(product)}
//               className={`flex w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 text-left text-xs last:border-0 ${index === highlight ? "bg-blue-50 text-slate-950" : "hover:bg-slate-50"}`}
//             >
//               <span className="truncate font-semibold">{getProductName(product)}</span>
//               <span className="shrink-0 font-mono text-[10px] text-slate-400">#{getProductId(product)}</span>
//             </button>
//           )) : (
//             <div className="px-3 py-3 text-xs text-slate-400">No matching product found</div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// }

// export default function InOutPage() {
//   const { data: allProducts = [] } = useCachedProducts();
//   const [direction, setDirection] = useState("IN");
//   const [date, setDate] = useState(todayISO());
//   const [received, setReceived] = useState("");
//   const [receivedOptions, setReceivedOptions] = useState([]);
//   const [lines, setLines] = useState(createRows);
//   const [saving, setSaving] = useState(false);
//   const [addingReceived, setAddingReceived] = useState(false);
//   const [error, setError] = useState("");
//   const [selection, setSelection] = useState({ startRow: 0, startCol: 0, endRow: 0, endCol: 0 });
//   const [isDragging, setIsDragging] = useState(false);
//   const gridRef = useRef(null);
//   const cellRefs = useRef({});

//   const setCellRef = (rowIndex, colIndex, element) => {
//     if (!cellRefs.current[rowIndex]) cellRefs.current[rowIndex] = {};
//     cellRefs.current[rowIndex][colIndex] = element;
//   };

//   const focusCell = (rowIndex, colIndex) => {
//     if (rowIndex < 0 || colIndex < 0 || rowIndex >= lines.length || colIndex > QTY_COL) return;
//     const element = cellRefs.current[rowIndex]?.[colIndex];
//     if (!element) return;
//     element.focus();
//     if (typeof element.select === "function" && colIndex === PRODUCT_COL) element.select();
//   };

//   const normalizeSelection = (current) => ({
//     minRow: Math.min(current.startRow, current.endRow),
//     maxRow: Math.max(current.startRow, current.endRow),
//     minCol: Math.min(current.startCol, current.endCol),
//     maxCol: Math.max(current.startCol, current.endCol),
//   });

//   const selectSingleCell = (row, col) => setSelection({ startRow: row, startCol: col, endRow: row, endCol: col });
//   const extendSelection = (row, col) => setSelection((current) => ({ ...current, endRow: row, endCol: col }));
//   const isCellSelected = (row, col) => {
//     const s = normalizeSelection(selection);
//     return row >= s.minRow && row <= s.maxRow && col >= s.minCol && col <= s.maxCol;
//   };

//   const load = useCallback(async (force = false) => {
//     setError("");
//     try {
//       const response = await (force ? refreshFGIMS : getFGIMS)("receivedFrom");
//       setReceivedOptions(rowsOf(response));
//     } catch (e) {
//       setError(errorMessage(e));
//     }
//   }, []);

//   useEffect(() => { load(); }, [load]);
//   useEffect(() => {
//     const stopDragging = () => setIsDragging(false);
//     document.addEventListener("mouseup", stopDragging);
//     return () => document.removeEventListener("mouseup", stopDragging);
//   }, []);

//   const updateLine = (rowIndex, patch) => {
//     setLines((current) => current.map((line, index) => index === rowIndex ? { ...line, ...patch } : line));
//   };

//   const selectProduct = (rowIndex, product) => {
//     if (!product) return;
//     updateLine(rowIndex, { product, query: getProductName(product) });
//     setTimeout(() => {
//       selectSingleCell(rowIndex, QTY_COL);
//       focusCell(rowIndex, QTY_COL);
//     }, 0);
//   };

//   const clearSelectedCells = useCallback(() => {
//     const s = normalizeSelection(selection);
//     setLines((current) => current.map((line, rowIndex) => {
//       if (rowIndex < s.minRow || rowIndex > s.maxRow) return line;
//       const next = { ...line };
//       if (s.minCol <= PRODUCT_COL && s.maxCol >= PRODUCT_COL) {
//         next.product = null;
//         next.query = "";
//       }
//       if (s.minCol <= QTY_COL && s.maxCol >= QTY_COL) next.quantity = "";
//       return next;
//     }));
//   }, [selection]);

//   const getBoundaryRow = (rowIndex, directionName) => {
//     let target = rowIndex;
//     if (directionName === "up") {
//       while (target > 0 && isFilledRow(lines[target - 1])) target--;
//     } else {
//       while (target < lines.length - 1 && isFilledRow(lines[target + 1])) target++;
//     }
//     return target;
//   };

//   const handleGridKeyDown = (rowIndex, colIndex, event) => {
//     const { key } = event;
//     if ((event.ctrlKey || event.metaKey) && ["c", "C", "v", "V"].includes(key)) return;

//     if ((event.ctrlKey || event.metaKey) && ["a", "A"].includes(key)) {
//       event.preventDefault();
//       event.stopPropagation();
//       setSelection({ startRow: 0, startCol: PRODUCT_COL, endRow: Math.max(lines.length - 1, 0), endCol: QTY_COL });
//       return;
//     }

//     if (key === "Delete" || key === "Backspace") {
//       const active = document.activeElement;
//       const s = normalizeSelection(selection);
//       const hasRange = s.minRow !== s.maxRow || s.minCol !== s.maxCol;
//       if (key === "Backspace" && active?.dataset?.sheetProductCell === "true" && !hasRange) return;
//       event.preventDefault();
//       clearSelectedCells();
//       return;
//     }

//     if ((event.ctrlKey || event.metaKey) && event.shiftKey && key.startsWith("Arrow")) {
//       if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) return;
//       event.preventDefault();
//       let nextRow = selection.endRow;
//       let nextCol = selection.endCol;
//       if (key === "ArrowUp") nextRow = getBoundaryRow(selection.endRow, "up");
//       if (key === "ArrowDown") nextRow = getBoundaryRow(selection.endRow, "down");
//       if (key === "ArrowLeft") nextCol = PRODUCT_COL;
//       if (key === "ArrowRight") nextCol = QTY_COL;
//       extendSelection(nextRow, nextCol);
//       focusCell(nextRow, nextCol);
//       return;
//     }

//     if (event.shiftKey && !event.ctrlKey && !event.metaKey && key.startsWith("Arrow")) {
//       if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) return;
//       event.preventDefault();
//       let nextRow = selection.endRow;
//       let nextCol = selection.endCol;
//       if (key === "ArrowUp") nextRow = Math.max(0, nextRow - 1);
//       if (key === "ArrowDown") nextRow = Math.min(lines.length - 1, nextRow + 1);
//       if (key === "ArrowLeft") nextCol = Math.max(PRODUCT_COL, nextCol - 1);
//       if (key === "ArrowRight") nextCol = Math.min(QTY_COL, nextCol + 1);
//       extendSelection(nextRow, nextCol);
//       focusCell(nextRow, nextCol);
//       return;
//     }

//     if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) {
//       event.preventDefault();
//       let nextRow = rowIndex;
//       let nextCol = colIndex;
//       if (key === "ArrowUp") nextRow = Math.max(0, rowIndex - 1);
//       if (key === "ArrowDown") nextRow = Math.min(lines.length - 1, rowIndex + 1);
//       if (key === "ArrowLeft") nextCol = Math.max(PRODUCT_COL, colIndex - 1);
//       if (key === "ArrowRight") nextCol = Math.min(QTY_COL, colIndex + 1);
//       selectSingleCell(nextRow, nextCol);
//       focusCell(nextRow, nextCol);
//       return;
//     }

//     if (key === "Tab" || key === "Enter") {
//       event.preventDefault();
//       let nextRow = rowIndex;
//       let nextCol = colIndex + 1;
//       if (nextCol > QTY_COL) { nextCol = PRODUCT_COL; nextRow += 1; }
//       if (nextRow >= lines.length) setLines((current) => [...current, blankLine()]);
//       selectSingleCell(nextRow, nextCol);
//       setTimeout(() => focusCell(nextRow, nextCol), 0);
//     }
//   };

//   const buildSelectedTSV = useCallback(() => {
//     const s = normalizeSelection(selection);
//     const output = [];
//     for (let row = s.minRow; row <= s.maxRow; row++) {
//       const values = [];
//       for (let col = s.minCol; col <= s.maxCol; col++) {
//         values.push(col === PRODUCT_COL ? (lines[row]?.query || getProductName(lines[row]?.product)) : (lines[row]?.quantity || ""));
//       }
//       output.push(values.join("\t"));
//     }
//     return output.join("\n");
//   }, [lines, selection]);

//   const handleClipboardPaste = useCallback((startRow, startCol, clipboardText) => {
//     if (!clipboardText) return;
//     const text = String(clipboardText).replace(/\r/g, "");
//     const pastedRows = text.split("\n");
//     while (pastedRows.length && pastedRows[pastedRows.length - 1] === "") pastedRows.pop();
//     if (!pastedRows.length) return;

//     setLines((current) => {
//       const updated = current.map((line) => ({ ...line }));
//       const required = startRow + pastedRows.length;
//       while (updated.length < required) updated.push(blankLine());

//       pastedRows.forEach((lineText, rowOffset) => {
//         const rowIndex = startRow + rowOffset;
//         lineText.split("\t").forEach((rawValue, colOffset) => {
//           const col = startCol + colOffset;
//           if (col > QTY_COL) return;
//           const value = rawValue.trim();
//           if (col === PRODUCT_COL) {
//             if (!value) {
//               updated[rowIndex].product = null;
//               updated[rowIndex].query = "";
//               return;
//             }
//             const product = allProducts.find((item) =>
//               normalize(getProductName(item)) === normalize(value) || normalize(getProductId(item)) === normalize(value)
//             );
//             updated[rowIndex].product = product || null;
//             updated[rowIndex].query = product ? getProductName(product) : value;
//           } else {
//             updated[rowIndex].quantity = digitsOnly(value);
//           }
//         });
//       });
//       return updated;
//     });

//     const maxColumns = Math.max(...pastedRows.map((line) => line.split("\t").length));
//     const endRow = startRow + pastedRows.length - 1;
//     const endCol = Math.min(QTY_COL, startCol + maxColumns - 1);
//     setSelection({ startRow, startCol, endRow, endCol });
//     setTimeout(() => focusCell(startRow, startCol), 0);
//   }, [allProducts]);

//   useEffect(() => {
//     const handleCopy = (event) => {
//       if (!gridRef.current?.contains(document.activeElement)) return;
//       const text = buildSelectedTSV();
//       if (!text) return;
//       event.preventDefault();
//       event.clipboardData?.setData("text/plain", text);
//     };
//     const handlePaste = (event) => {
//       if (!gridRef.current?.contains(document.activeElement)) return;
//       if (document.activeElement?.dataset?.sheetProductCell === "true") return;
//       event.preventDefault();
//       handleClipboardPaste(selection.startRow, selection.startCol, event.clipboardData?.getData("text/plain"));
//     };
//     document.addEventListener("copy", handleCopy);
//     document.addEventListener("paste", handlePaste);
//     return () => {
//       document.removeEventListener("copy", handleCopy);
//       document.removeEventListener("paste", handlePaste);
//     };
//   }, [buildSelectedTSV, handleClipboardPaste, selection]);

//   const validLines = lines.filter((line) => line.product || line.quantity || line.query.trim());
//   const validItems = lines.filter((line) => line.product && Number.isInteger(Number(line.quantity)) && Number(line.quantity) > 0);
//   const totalQuantity = validItems.reduce((sum, line) => sum + Number(line.quantity || 0), 0);
//   const formReady = Boolean(received.trim() && validItems.length > 0 && validItems.length === validLines.length);

//   const addReceived = async () => {
//     const name = received.trim();
//     if (!name) return toast.error("Enter a Received From name first.");
//     setAddingReceived(true);
//     try {
//       const saved = await postFGIMS("receivedFrom", { name });
//       setReceivedOptions((current) => current.some((item) => item.id === saved.id)
//         ? current
//         : [...current, saved].sort((a, b) => String(a.name).localeCompare(String(b.name))));
//       setReceived(saved.name);
//       toast.success("Received From option saved.");
//     } catch (e) {
//       toast.error(errorMessage(e));
//     } finally {
//       setAddingReceived(false);
//     }
//   };

//   const submit = async (event) => {
//     event.preventDefault();
//     if (!validLines.length) return toast.error("Select at least one product.");
//     if (validItems.length !== validLines.length) return toast.error("Each used row needs a valid product and a positive whole quantity.");
//     if (!received.trim()) return toast.error("Enter Received From / Location.");

//     setSaving(true);
//     try {
//       await postFGIMS("inout", {
//         transaction_date: date,
//         direction,
//         received_from: received.trim(),
//         items: validItems.map((line) => ({
//           product: getProductId(line.product),
//           quantity: Number(line.quantity),
//         })),
//       });
//       toast.success(`${validItems.length} ${direction} entries saved successfully.`);
//       setLines(createRows());
//       setSelection({ startRow: 0, startCol: 0, endRow: 0, endCol: 0 });
//       await load(true);
//     } catch (e) {
//       toast.error(errorMessage(e));
//     } finally {
//       setSaving(false);
//     }
//   };

//   const addRow = () => setLines((current) => [...current, blankLine()]);
 
//   return (
//     <div className="space-y-3 pb-8">
      
//       {error && <ErrorState error={error} onRetry={() => load(true)} />}

//       <form onSubmit={submit} className="space-y-3">
//         <section className="overflow-hidden border border-slate-300 bg-white shadow-sm">
//           <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-slate-100 px-3 py-2">
//             <div className="flex items-center gap-2">
//               <Package size={15} className="text-slate-600" />
//               <span className="text-xs font-extrabold uppercase tracking-wide text-slate-800">Transaction details</span>
//             </div>
//             <div className="flex items-center gap-1 rounded border border-slate-300 bg-white p-1">
//               <button type="button" onClick={() => setDirection("IN")} className={`flex h-7 items-center gap-1.5 px-3 text-[11px] font-extrabold ${direction === "IN" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
//                 <ArrowDownToLine size={13} /> Stock IN
//               </button>
//               <button type="button" onClick={() => setDirection("OUT")} className={`flex h-7 items-center gap-1.5 px-3 text-[11px] font-extrabold ${direction === "OUT" ? "bg-rose-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
//                 <ArrowUpFromLine size={13} /> Stock OUT
//               </button>
//             </div>
//           </div>

//           <div className="grid gap-3 p-3 md:grid-cols-[190px_minmax(220px,1fr)_auto] md:items-end">
//             <label className="block">
//               <span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">Transaction date</span>
//               <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-9 w-full border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500" />
//             </label>
//             <label className="block">
//               <span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">Received From / Location</span>
//               <input list="fgims-received-from-options" value={received} onChange={(event) => setReceived(event.target.value)} placeholder="Select or type a name / location" className="h-9 w-full border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500" />
//               <datalist id="fgims-received-from-options">
//                 {receivedOptions.map((item) => <option key={item.id ?? item.name} value={item.name} />)}
//               </datalist>
//             </label>
//             <button type="button" onClick={addReceived} disabled={addingReceived || !received.trim()} className="inline-flex h-9 items-center justify-center gap-1.5 border border-slate-300 bg-slate-50 px-3 text-[11px] font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50">
//               {addingReceived ? <RotateCw size={13} className="animate-spin" /> : <Plus size={13} />}
//               Save Received From
//             </button>
//           </div>
//         </section>

//         <section className="overflow-hidden border border-slate-400 bg-white shadow-sm">
//           <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-[#e8eef5] px-3 py-2">
//             <div>
//               <div className="text-xs font-extrabold uppercase tracking-wide text-slate-800">IN / OUT Entry Sheet</div>
//               <div className="mt-0.5 text-[10px] text-slate-500">Select cells, paste multiple rows from Excel, or enter products one by one.</div>
//             </div>
//             <div className="flex flex-wrap items-center gap-1.5">
//               <button type="button" onClick={clearSelectedCells} className="inline-flex h-7 items-center gap-1 border border-slate-300 bg-white px-2.5 text-[10px] font-bold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"><Eraser size={12} /> Clear</button>
//               <button type="button" onClick={addRow} className="inline-flex h-7 items-center gap-1 border border-slate-700 bg-slate-800 px-2.5 text-[10px] font-bold text-white hover:bg-slate-700"><Plus size={12} /> Add Row</button>
//             </div>
//           </div>

//           <div ref={gridRef} className="w-full overflow-x-auto select-none">
//             <table className="w-full min-w-[690px] border-collapse text-xs">
//               <thead>
//                 <tr className="h-8 bg-[#eef2f6] text-[10px] font-bold uppercase tracking-wide text-slate-600">
//                   <th className="sticky left-0 z-20 w-12 border border-slate-300 bg-[#e5ebf2] px-2 text-center">#</th>
//                   <th className="w-[58%] border border-slate-300 px-3 text-left">Product / Item Name</th>
//                   <th className="w-36 border border-slate-300 px-3 text-center">Quantity</th>
//                   <th className="w-32 border border-slate-300 px-2 text-center">Stock</th>
                 
//                 </tr>
//               </thead>
//               <tbody>
//                 {lines.map((line, rowIndex) => {
//                   const productSelected = isCellSelected(rowIndex, PRODUCT_COL);
//                   const qtySelected = isCellSelected(rowIndex, QTY_COL);
//                   return (
//                     <tr key={line.key} className="h-[36px] hover:bg-slate-50">
//                       <td className="sticky left-0 z-10 border border-slate-300 bg-slate-50 text-center text-[10px] font-medium text-slate-400">{rowIndex + 1}</td>
//                       <td
//                         className={`relative border border-slate-300 p-0 ${productSelected ? "bg-blue-50 ring-2 ring-inset ring-blue-500" : "bg-white"}`}
//                         onMouseDown={(event) => {
//                           if (event.shiftKey) extendSelection(rowIndex, PRODUCT_COL);
//                           else selectSingleCell(rowIndex, PRODUCT_COL);
//                           setIsDragging(true);
//                         }}
//                         onMouseEnter={() => { if (isDragging) extendSelection(rowIndex, PRODUCT_COL); }}
//                       >
//                         <SheetProductCell
//                           products={allProducts}
//                           value={line.query || getProductName(line.product)}
//                           onSelect={(product, typedValue) => {
//                             if (product) selectProduct(rowIndex, product);
//                             else if (typedValue !== undefined) updateLine(rowIndex, { product: null, query: typedValue });
//                           }}
//                           onGridKeyDown={(event) => handleGridKeyDown(rowIndex, PRODUCT_COL, event)}
//                           onPaste={(event) => {
//                             event.preventDefault();
//                             handleClipboardPaste(rowIndex, PRODUCT_COL, event.clipboardData?.getData("text/plain"));
//                           }}
//                           inputRef={(element) => setCellRef(rowIndex, PRODUCT_COL, element)}
//                         />
//                       </td>
                      
//                       <td
//                         className={`border border-slate-300 p-0 ${qtySelected ? "bg-blue-50 ring-2 ring-inset ring-blue-500" : "bg-white"}`}
//                         onMouseDown={(event) => {
//                           if (event.shiftKey) extendSelection(rowIndex, QTY_COL);
//                           else selectSingleCell(rowIndex, QTY_COL);
//                           setIsDragging(true);
//                         }}
//                         onMouseEnter={() => { if (isDragging) extendSelection(rowIndex, QTY_COL); }}
//                       >
//                         <input
//                           ref={(element) => setCellRef(rowIndex, QTY_COL, element)}
//                           type="text"
//                           inputMode="numeric"
//                           value={line.quantity}
//                           onChange={(event) => updateLine(rowIndex, { quantity: digitsOnly(event.target.value) })}
//                           onKeyDown={(event) => handleGridKeyDown(rowIndex, QTY_COL, event)}
//                           autoComplete="off"
//                           className="h-full min-h-[35px] w-full rounded-none border border-transparent bg-transparent px-3 text-center text-xs font-bold tabular-nums text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
//                           placeholder="0"
//                         />
//                       </td>
//                     <td className="border border-slate-300 bg-slate-50 px-2 text-center font-mono text-[10px] text-slate-500">{getProductStock(line.product) ?? "—"}</td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>

//           <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
//             <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
//               <span>Rows: <b className="text-slate-700">{lines.length}</b></span>
//               <span>Valid products: <b className="text-slate-700">{validItems.length}</b></span>
//               <span>Total quantity: <b className="text-slate-800">{totalQuantity.toLocaleString("en-IN")}</b></span>
//             </div>
//             <span className="font-bold text-slate-700">{direction === "IN" ? "STOCK IN · POSITIVE MOVEMENT" : "STOCK OUT · NEGATIVE MOVEMENT"}</span>
//           </div>

//           <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 bg-white px-3 py-2 text-[9px] text-slate-500">
//             <span className="inline-flex items-center gap-1 font-bold text-slate-600"><Keyboard size={11} /> Keyboard:</span>
//             <span>↑ ↓ ← → Navigate</span><span>Shift + Arrow Select</span><span>Ctrl + Shift + Arrow Extend</span><span>Ctrl + A Select all</span><span>Ctrl + C / Ctrl + V Copy / Paste</span><span>Delete Clear</span><span>Tab / Enter Next</span>
//           </div>
//         </section>

//         <section className="flex flex-wrap items-center justify-between gap-3 border border-slate-300 bg-white p-3 shadow-sm">
//           <div className="flex items-center gap-2">
//             {formReady ? <CheckCircle2 size={17} className="text-emerald-600" /> : <AlertCircle size={17} className="text-amber-600" />}
//             <div>
//               <div className="text-xs font-extrabold text-slate-800">{formReady ? "Ready to save" : "Complete the entry details"}</div>
//               <div className="text-[10px] text-slate-500">{validItems.length} valid row(s) · {received.trim() ? "Received From selected" : "Received From required"}</div>
//             </div>
//           </div>
//           <button type="submit" disabled={saving || !formReady} className={`inline-flex h-10 min-w-[190px] items-center justify-center gap-2 px-5 text-xs font-extrabold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${direction === "IN" ? "bg-emerald-700 hover:bg-emerald-800" : "bg-rose-700 hover:bg-rose-800"}`}>
//             {saving ? <RotateCw size={15} className="animate-spin" /> : <Save size={15} />}
//             {saving ? "Saving transaction..." : `Save Stock ${direction}`}
//           </button>
//         </section>
//       </form>
//     </div>
//   );
// }





import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useCachedProducts } from "../../hooks/useCachedProducts";
import { useAuth } from "../../context/AuthContext";
import {
  Plus,
  Eraser,
  Save,
  CheckCircle2,
  AlertCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Keyboard,
  RotateCw,
  Package,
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
import { PageTitle, ErrorState } from "../components/FGIMSUI";

const PRODUCT_COL = 0;
const QTY_COL = 1;
const INITIAL_ROWS = 12;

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
const isFilledRow = (row) => Boolean(row?.product || String(row?.query || "").trim());
const INOUT_DRAFT_KEY = "fgims-inout-draft";
const readInOutDraft = () => {
  try { const value = localStorage.getItem(INOUT_DRAFT_KEY); return value ? JSON.parse(value) : null; }
  catch { return null; }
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
  const wrapperRef = useRef(null);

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
    return products.filter((product) => {
      const name = normalize(getProductName(product));
      const id = normalize(getProductId(product));
      return name.includes(search) || id.includes(search);
    }).slice(0, 12);
  }, [products, term]);

  useEffect(() => setHighlight(0), [term]);

  useEffect(() => {
    const close = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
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
          setHasTyped(Boolean(next.trim()));
          setOpen(Boolean(next.trim()));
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
        className="h-full min-h-[35px] w-full rounded-none border border-transparent bg-transparent px-2.5 text-left text-xs font-medium text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
      />
      {open && hasTyped && (
        <div className="absolute left-0 top-full z-[100] max-h-64 w-full min-w-[280px] overflow-y-auto border border-slate-300 bg-white shadow-xl">
          {filtered.length ? filtered.map((product, index) => (
            <button
              key={getProductId(product) ?? `${getProductName(product)}-${index}`}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(product)}
              className={`flex w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-2 text-left text-xs last:border-0 ${index === highlight ? "bg-blue-50 text-slate-950" : "hover:bg-slate-50"}`}
            >
              <span className="truncate font-semibold">{getProductName(product)}</span>
              <span className="shrink-0 font-mono text-[10px] text-slate-400">#{getProductId(product)}</span>
            </button>
          )) : (
            <div className="px-3 py-3 text-xs text-slate-400">No matching product found</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function InOutPage() {
  const { user } = useAuth();
  const { data: allProducts = [] } = useCachedProducts();
  const userId = String(user?.user_id || "").trim().toUpperCase();
  const userRole = String(user?.role || user?.user_type || "").toUpperCase();
  const canSelectOut = !["DIS0001", "PUR0001"].includes(userId) ||
    userRole === "ADMIN" || userRole === "CRM" || !!user?.is_superuser;
  const initialDraft = useMemo(() => readInOutDraft(), []);
  const [direction, setDirection] = useState(
    !canSelectOut ? "IN" : (initialDraft?.direction || "IN")
  );
  useEffect(() => {
    if (!canSelectOut && direction !== "IN") setDirection("IN");
  }, [canSelectOut, direction]);
  const [date, setDate] = useState(initialDraft?.date || todayISO());
  const [received, setReceived] = useState(initialDraft?.received || "");
  const [receivedSearch, setReceivedSearch] = useState(initialDraft?.received || "");
  const [showReceivedOptions, setShowReceivedOptions] = useState(false);
  const [receivedHighlight, setReceivedHighlight] = useState(0);
  const [receivedOptions, setReceivedOptions] = useState([]);
  const [newReceivedName, setNewReceivedName] = useState("");
  const [lines, setLines] = useState(() => initialDraft?.lines?.length ? initialDraft.lines : createRows());
  const [saving, setSaving] = useState(false);
  const [addingReceived, setAddingReceived] = useState(false);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState({ startRow: 0, startCol: 0, endRow: 0, endCol: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const gridRef = useRef(null);
  const cellRefs = useRef({});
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
    if (typeof element.select === "function" && colIndex === PRODUCT_COL) element.select();
  };

  const normalizeSelection = (current) => ({
    minRow: Math.min(current.startRow, current.endRow),
    maxRow: Math.max(current.startRow, current.endRow),
    minCol: Math.min(current.startCol, current.endCol),
    maxCol: Math.max(current.startCol, current.endCol),
  });

  const selectSingleCell = (row, col) => setSelection({ startRow: row, startCol: col, endRow: row, endCol: col });
  const extendSelection = (row, col) => setSelection((current) => ({ ...current, endRow: row, endCol: col }));
  const isCellSelected = (row, col) => {
    const s = normalizeSelection(selection);
    return row >= s.minRow && row <= s.maxRow && col >= s.minCol && col <= s.maxCol;
  };

  const load = useCallback(async (force = false) => {
    setError("");
    try {
      const response = await (force ? refreshFGIMS : getFGIMS)("receivedFrom");
      setReceivedOptions(rowsOf(response));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Keep an editable browser draft, matching Dispatch. It is cleared only after a successful save.
  useEffect(() => {
    if (skipDraftSaveRef.current) {
      skipDraftSaveRef.current = false;
      localStorage.removeItem(INOUT_DRAFT_KEY);
      return;
    }
    localStorage.setItem(INOUT_DRAFT_KEY, JSON.stringify({ direction, date, received, lines }));
  }, [direction, date, received, lines]);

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

  const updateLine = (rowIndex, patch) => {
    setLines((current) => current.map((line, index) => index === rowIndex ? { ...line, ...patch } : line));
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
    setLines((current) => current.map((line, rowIndex) => {
      if (rowIndex < s.minRow || rowIndex > s.maxRow) return line;
      const next = { ...line };
      if (s.minCol <= PRODUCT_COL && s.maxCol >= PRODUCT_COL) {
        next.product = null;
        next.query = "";
      }
      if (s.minCol <= QTY_COL && s.maxCol >= QTY_COL) next.quantity = "";
      return next;
    }));
  }, [selection]);

  const getBoundaryRow = (rowIndex, directionName) => {
    let target = rowIndex;
    if (directionName === "up") {
      while (target > 0 && isFilledRow(lines[target - 1])) target--;
    } else {
      while (target < lines.length - 1 && isFilledRow(lines[target + 1])) target++;
    }
    return target;
  };

  const handleGridKeyDown = (rowIndex, colIndex, event) => {
    const { key } = event;
    if ((event.ctrlKey || event.metaKey) && ["c", "C", "v", "V"].includes(key)) return;

    if ((event.ctrlKey || event.metaKey) && ["a", "A"].includes(key)) {
      event.preventDefault();
      event.stopPropagation();
      setSelection({ startRow: 0, startCol: PRODUCT_COL, endRow: Math.max(lines.length - 1, 0), endCol: QTY_COL });
      return;
    }

    if (key === "Delete" || key === "Backspace") {
      const active = document.activeElement;
      const s = normalizeSelection(selection);
      const hasRange = s.minRow !== s.maxRow || s.minCol !== s.maxCol;
      if (key === "Backspace" && active?.dataset?.sheetProductCell === "true" && !hasRange) return;
      event.preventDefault();
      clearSelectedCells();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.shiftKey && key.startsWith("Arrow")) {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) return;
      event.preventDefault();
      let nextRow = selection.endRow;
      let nextCol = selection.endCol;
      if (key === "ArrowUp") nextRow = getBoundaryRow(selection.endRow, "up");
      if (key === "ArrowDown") nextRow = getBoundaryRow(selection.endRow, "down");
      if (key === "ArrowLeft") nextCol = PRODUCT_COL;
      if (key === "ArrowRight") nextCol = QTY_COL;
      extendSelection(nextRow, nextCol);
      focusCell(nextRow, nextCol);
      return;
    }

    if (event.shiftKey && !event.ctrlKey && !event.metaKey && key.startsWith("Arrow")) {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) return;
      event.preventDefault();
      let nextRow = selection.endRow;
      let nextCol = selection.endCol;
      if (key === "ArrowUp") nextRow = Math.max(0, nextRow - 1);
      if (key === "ArrowDown") nextRow = Math.min(lines.length - 1, nextRow + 1);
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
      if (key === "ArrowDown") nextRow = Math.min(lines.length - 1, rowIndex + 1);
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
        values.push(col === PRODUCT_COL ? (lines[row]?.query || getProductName(lines[row]?.product)) : (lines[row]?.quantity || ""));
      }
      output.push(values.join("\t"));
    }
    return output.join("\n");
  }, [lines, selection]);

  const handleClipboardPaste = useCallback((startRow, startCol, clipboardText) => {
    if (!clipboardText) return;
    const text = String(clipboardText).replace(/\r/g, "");
    const pastedRows = text.split("\n");
    while (pastedRows.length && pastedRows[pastedRows.length - 1] === "") pastedRows.pop();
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
            const product = allProducts.find((item) =>
              normalize(getProductName(item)) === normalize(value) || normalize(getProductId(item)) === normalize(value)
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

    const maxColumns = Math.max(...pastedRows.map((line) => line.split("\t").length));
    const endRow = startRow + pastedRows.length - 1;
    const endCol = Math.min(QTY_COL, startCol + maxColumns - 1);
    setSelection({ startRow, startCol, endRow, endCol });
    setTimeout(() => focusCell(startRow, startCol), 0);
  }, [allProducts]);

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
      handleClipboardPaste(selection.startRow, selection.startCol, event.clipboardData?.getData("text/plain"));
    };
    document.addEventListener("copy", handleCopy);
    document.addEventListener("paste", handlePaste);
    return () => {
      document.removeEventListener("copy", handleCopy);
      document.removeEventListener("paste", handlePaste);
    };
  }, [buildSelectedTSV, handleClipboardPaste, selection]);

  const validLines = lines.filter((line) => line.product || line.quantity || line.query.trim());
  const validItems = lines.filter((line) => line.product && Number.isInteger(Number(line.quantity)) && Number(line.quantity) > 0);
  const totalQuantity = validItems.reduce((sum, line) => sum + Number(line.quantity || 0), 0);
  const formReady = Boolean(received.trim() && validItems.length > 0 && validItems.length === validLines.length);

  const filteredReceivedOptions = receivedOptions.filter((item) => normalize(item.name).includes(normalize(receivedSearch))).slice(0, 12);
  const chooseReceived = (name) => {
    setReceived(name);
    setReceivedSearch(name);
    setShowReceivedOptions(false);
    setReceivedHighlight(0);
  };

  const addReceived = async () => {
    const name = newReceivedName.trim();
    if (!name) return toast.error("Enter a location name in the last row.");
    if (receivedOptions.some((item) => normalize(item.name) === normalize(name))) {
      chooseReceived(receivedOptions.find((item) => normalize(item.name) === normalize(name)).name);
      setNewReceivedName("");
      return toast("This location is already in the list.");
    }
    setAddingReceived(true);
    try {
      await postFGIMS("receivedFrom", { name });
      // Bypass the 3-hour cache so the new option appears immediately.
      const fresh = await refreshFGIMS("receivedFrom");
      const options = rowsOf(fresh);
      setReceivedOptions(options);
      const saved = options.find((item) => normalize(item.name) === normalize(name));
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
    if (validItems.length !== validLines.length) return toast.error("Each used row needs a valid product and a positive whole quantity.");
    if (!received.trim()) return toast.error("Enter Received From / Location.");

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

  const addRow = () => setLines((current) => [...current, blankLine()]);
 
  return (
    <div className="space-y-3 pb-8">
      
      {error && <ErrorState error={error} onRetry={() => load(true)} />}

      <form onSubmit={submit} className="space-y-3">

        <div className="grid min-w-0 grid-cols-1 items-start gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">

        <section className="overflow-hidden border border-slate-400 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-[#e8eef5] px-3 py-2">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-800">IN / OUT Entry Sheet</div>
              <div className="mt-0.5 text-[10px] text-slate-500">Select cells, paste multiple rows from Excel, or enter products one by one.</div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={clearSelectedCells} className="inline-flex h-7 items-center gap-1 border border-slate-300 bg-white px-2.5 text-[10px] font-bold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"><Eraser size={12} /> Clear</button>
              <button type="button" onClick={addRow} className="inline-flex h-7 items-center gap-1 border border-slate-700 bg-slate-800 px-2.5 text-[10px] font-bold text-white hover:bg-slate-700"><Plus size={12} /> Add Row</button>
            </div>
          </div>

          <div ref={gridRef} className="w-full overflow-x-auto select-none">
            <table className="w-full min-w-[690px] border-collapse text-xs">
              <thead>
                <tr className="h-8 bg-[#eef2f6] text-[10px] font-bold uppercase tracking-wide text-slate-600">
                  <th className="sticky left-0 z-20 w-12 border border-slate-300 bg-[#e5ebf2] px-2 text-center">#</th>
                  <th className="w-[58%] border border-slate-300 px-3 text-left">Product / Item Name</th>
                  <th className="w-36 border border-slate-300 px-3 text-center">Quantity</th>
                  <th className="w-32 border border-slate-300 px-2 text-center">Stock</th>
                 
                </tr>
              </thead>
              <tbody>
                {lines.map((line, rowIndex) => {
                  const productSelected = isCellSelected(rowIndex, PRODUCT_COL);
                  const qtySelected = isCellSelected(rowIndex, QTY_COL);
                  return (
                    <tr key={line.key} className="h-[36px] hover:bg-slate-50">
                      <td className={`sticky left-0 z-10 border border-slate-300 text-center text-[10px] font-medium ${productSelected ? "bg-blue-100 text-blue-700 ring-2 ring-inset ring-blue-500" : "bg-slate-50 text-slate-400"}`}>{rowIndex + 1}</td>
                      <td
                        className={`relative border border-slate-300 p-0 ${productSelected ? "bg-blue-50 ring-2 ring-inset ring-blue-500" : "bg-white"}`}
                        onMouseDown={(event) => {
                          if (event.shiftKey) extendSelection(rowIndex, PRODUCT_COL);
                          else selectSingleCell(rowIndex, PRODUCT_COL);
                          setIsDragging(true);
                        }}
                        onMouseEnter={() => { if (isDragging) extendSelection(rowIndex, PRODUCT_COL); }}
                      >
                        <SheetProductCell
                          products={allProducts}
                          value={line.query || getProductName(line.product)}
                          onSelect={(product, typedValue) => {
                            if (product) selectProduct(rowIndex, product);
                            else if (typedValue !== undefined) updateLine(rowIndex, { product: null, query: typedValue });
                          }}
                          onGridKeyDown={(event) => handleGridKeyDown(rowIndex, PRODUCT_COL, event)}
                          onPaste={(event) => {
                            event.preventDefault();
                            handleClipboardPaste(rowIndex, PRODUCT_COL, event.clipboardData?.getData("text/plain"));
                          }}
                          inputRef={(element) => setCellRef(rowIndex, PRODUCT_COL, element)}
                        />
                      </td>
                      
                      <td
                        className={`border border-slate-300 p-0 ${qtySelected ? "bg-blue-50 ring-2 ring-inset ring-blue-500" : "bg-white"}`}
                        onMouseDown={(event) => {
                          if (event.shiftKey) extendSelection(rowIndex, QTY_COL);
                          else selectSingleCell(rowIndex, QTY_COL);
                          setIsDragging(true);
                        }}
                        onMouseEnter={() => { if (isDragging) extendSelection(rowIndex, QTY_COL); }}
                      >
                        <input
                          ref={(element) => setCellRef(rowIndex, QTY_COL, element)}
                          type="text"
                          inputMode="numeric"
                          value={line.quantity}
                          onChange={(event) => updateLine(rowIndex, { quantity: digitsOnly(event.target.value) })}
                          onKeyDown={(event) => handleGridKeyDown(rowIndex, QTY_COL, event)}
                          autoComplete="off"
                          className="h-full min-h-[35px] w-full rounded-none border border-transparent bg-transparent px-3 text-center text-xs font-bold tabular-nums text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-300"
                          placeholder="0"
                        />
                      </td>
                    <td className="border border-slate-300 bg-slate-50 px-2 text-center font-mono text-[10px] text-slate-500">{getProductStock(line.product) ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300 bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>Rows: <b className="text-slate-700">{lines.length}</b></span>
              <span>Valid products: <b className="text-slate-700">{validItems.length}</b></span>
              <span>Total quantity: <b className="text-slate-800">{totalQuantity.toLocaleString("en-IN")}</b></span>
            </div>
            <span className="font-bold text-slate-700">{direction === "IN" ? "STOCK IN · POSITIVE MOVEMENT" : "STOCK OUT · NEGATIVE MOVEMENT"}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 bg-white px-3 py-2 text-[9px] text-slate-500">
            <span className="inline-flex items-center gap-1 font-bold text-slate-600"><Keyboard size={11} /> Keyboard:</span>
            <span>↑ ↓ ← → Navigate</span><span>Shift + Arrow Select</span><span>Ctrl + Shift + Arrow Extend</span><span>Ctrl + A Select all</span><span>Ctrl + C / Ctrl + V Copy / Paste</span><span>Delete Clear</span><span>Tab / Enter Next</span>
          </div>
        </section>

        <aside className="space-y-3">
          <section className="overflow-hidden border border-slate-300 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 bg-slate-100 px-3 py-2">
            <div className="flex items-center gap-2">
              <Package size={15} className="text-slate-600" />
              <span className="text-xs font-extrabold uppercase tracking-wide text-slate-800">Transaction details</span>
            </div>
            <div className="flex items-center gap-1 rounded border border-slate-300 bg-white p-1">
              <button type="button" onClick={() => setDirection("IN")} className={`flex h-7 items-center gap-1.5 px-3 text-[11px] font-extrabold ${direction === "IN" ? "bg-emerald-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
                <ArrowDownToLine size={13} /> Stock IN
              </button>
              {canSelectOut && (
                <button type="button" onClick={() => setDirection("OUT")} className={`flex h-7 items-center gap-1.5 px-3 text-[11px] font-extrabold ${direction === "OUT" ? "bg-rose-700 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
                  <ArrowUpFromLine size={13} /> Stock OUT
                </button>
              )}
            </div>
          </div>
          <div className="grid gap-3 p-3 sm:grid-cols-1">
            <label className="block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">Transaction date</span>
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-9 w-full border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500" />
            </label>
            <label className="relative block">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-500">Received From / Location</span>
              <input value={receivedSearch} onFocus={() => setShowReceivedOptions(true)} onChange={(event) => { setReceivedSearch(event.target.value); setReceived(""); setShowReceivedOptions(true); setReceivedHighlight(0); }} onKeyDown={(event) => {
                if (event.key === "ArrowDown" && filteredReceivedOptions.length) { event.preventDefault(); setReceivedHighlight((v) => Math.min(v + 1, filteredReceivedOptions.length - 1)); }
                else if (event.key === "ArrowUp" && filteredReceivedOptions.length) { event.preventDefault(); setReceivedHighlight((v) => Math.max(0, v - 1)); }
                else if (event.key === "Enter" && showReceivedOptions && filteredReceivedOptions[receivedHighlight]) { event.preventDefault(); chooseReceived(filteredReceivedOptions[receivedHighlight].name); }
                else if (event.key === "Escape") setShowReceivedOptions(false);
              }} placeholder="Search Received From / Location..." autoComplete="off" className="h-9 w-full border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500" />
              {showReceivedOptions && <div className="absolute left-0 right-0 top-full z-[120] max-h-56 overflow-y-auto border border-slate-300 bg-white shadow-xl">
                {filteredReceivedOptions.length ? filteredReceivedOptions.map((item, index) => <button type="button" key={item.id ?? item.name} onMouseDown={(event) => event.preventDefault()} onClick={() => chooseReceived(item.name)} className={`block w-full border-b border-slate-100 px-3 py-2 text-left text-xs last:border-0 ${index === receivedHighlight ? "bg-blue-50 font-bold" : "hover:bg-slate-50"}`}>{item.name}</button>) : <div className="px-3 py-3 text-xs text-slate-400">No matching location found</div>}
              </div>}
            </label>
          </div>
        </section>
          <section className="overflow-hidden border border-slate-400 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-300 bg-[#e8eef5] px-3 py-2">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wide text-slate-800">Location / Received From</div>
              <div className="mt-0.5 text-[10px] text-slate-500">Saved options from backend</div>
            </div>
            <span className="border border-slate-300 bg-white px-2 py-1 text-[10px] font-bold tabular-nums text-slate-600">{receivedOptions.length}</span>
          </div>
          <div className="max-h-[560px] overflow-y-auto">
            <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-slate-100">
                <tr className="h-8 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                  <th className="w-10 border border-slate-300 px-2 text-center">#</th>
                  <th className="border border-slate-300 px-2 text-left">Location</th>
                </tr>
              </thead>
              <tbody>
                {receivedOptions.map((item, index) => (
                  <tr key={item.id} className={`h-8 cursor-pointer ${received === item.name ? "bg-emerald-50" : "hover:bg-slate-50"}`} onClick={() => chooseReceived(item.name)}>
                    <td className="border border-slate-200 px-2 text-center text-[10px] text-slate-400">{index + 1}</td>
                    <td className="border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700">{item.name}</td>
                  </tr>
                ))}
                <tr className="h-9 bg-amber-50">
                  <td className="border border-slate-300 px-2 text-center text-[10px] font-bold text-slate-500">+</td>
                  <td className="border border-slate-300 p-0">
                    <div className="flex min-w-0 items-center">
                      <input value={newReceivedName} onChange={(event) => setNewReceivedName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addReceived(); } }} placeholder="Add new location..." className="h-9 min-w-0 flex-1 bg-transparent px-2 text-xs outline-none placeholder:text-slate-400 focus:bg-white" />
                      <button type="button" onClick={addReceived} disabled={addingReceived || !newReceivedName.trim()} title="Save location" className="flex h-9 w-9 shrink-0 items-center justify-center border-l border-slate-300 bg-amber-400 text-slate-900 hover:bg-amber-500 disabled:opacity-40">
                        {addingReceived ? <RotateCw size={13} className="animate-spin" /> : <Plus size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-200 bg-slate-50 px-3 py-2 text-[10px] text-slate-500">Click any name to select it. Add new names in the last row.</div>
          </section>
        </aside>
        </div>

        <section className="flex flex-wrap items-center justify-between gap-3 border border-slate-300 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-2">
            {formReady ? <CheckCircle2 size={17} className="text-emerald-600" /> : <AlertCircle size={17} className="text-amber-600" />}
            <div>
              <div className="text-xs font-extrabold text-slate-800">{formReady ? "Ready to save" : "Complete the entry details"}</div>
              <div className="text-[10px] text-slate-500">{validItems.length} valid row(s) · {received.trim() ? "Received From selected" : "Received From required"}</div>
            </div>
          </div>
          <button type="submit" disabled={saving || !formReady} className={`inline-flex h-10 min-w-[190px] items-center justify-center gap-2 px-5 text-xs font-extrabold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${direction === "IN" ? "bg-emerald-700 hover:bg-emerald-800" : "bg-rose-700 hover:bg-rose-800"}`}>
            {saving ? <RotateCw size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Saving transaction..." : `Save Stock ${direction}`}
          </button>
        </section>
      </form>
    </div>
  );
}
