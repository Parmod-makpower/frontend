import React, { useEffect, useState } from "react";
import { ArrowLeftRight, RotateCcw, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { getFGIMS, postFGIMS, errorMessage, rowsOf } from "../api/fgImsApi";
import { todayISO } from "../components/fgimsUtils";
import { PageTitle, Panel, Field, inputClass, selectClass, btnPrimary, btnSecondary } from "../components/FGIMSUI";
import toast from "react-hot-toast";

export default function TransferPage() {
  const [locations, setLocations] = useState([]);
  const [mode, setMode] = useState("transfer");
  const [movement, setMovement] = useState({ items: [{ product: "", quantity: "" }], direction: "IN", source: "PURCHASE", transaction_date: todayISO(), location_name: "", party_name: "", reference: "", remarks: "" });
  const [form, setForm] = useState({
    product_id: "",
    from_location_id: "",
    to_location_id: "",
    quantity: "",
    transaction_date: todayISO(),
    party_name: "",
    reference: "",
    remarks: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getFGIMS("locations")
      .then(rowsOf)
      .then(setLocations)
      .catch((e) => toast.error(errorMessage(e)));
  }, []);

  const set = (k, v) => setForm((s) => ({ ...s, [k]: v }));
  const setMove = (k, v) => setMovement((s) => ({ ...s, [k]: v }));

  const submitMovement = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const locationName = movement.location_name.trim();
      let loc = locations.find((x) => x.name.toLowerCase() === locationName.toLowerCase());
      if (!loc) {
        loc = await postFGIMS("locations", { name: locationName });
        setLocations((prev) => [...prev, loc].sort((a,b) => a.name.localeCompare(b.name)));
      }
      const items = movement.items.filter((x) => x.product && x.quantity).map((x) => ({ product: Number(x.product), quantity: Number(x.quantity) }));
      if (!items.length) throw new Error("Add at least one product and quantity.");
      const result = await postFGIMS("ledger", {
        items, location: Number(loc.id), direction: movement.direction,
        transaction_date: movement.transaction_date,
        source: movement.direction === "IN" ? "PURCHASE" : movement.source,
        party_name: movement.party_name.trim() || locationName,
        reference: movement.reference, remarks: movement.remarks,
      });
      toast.success(`${result.created} stock ${movement.direction} rows saved${movement.direction === "IN" ? " as purchase/receipt" : " as stock out"}`);
      setMovement((s) => ({ ...s, items: [{ product: "", quantity: "" }], party_name: "", reference: "", remarks: "" }));
    } catch (e) { toast.error(errorMessage(e)); }
    finally { setSaving(false); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.from_location_id === form.to_location_id) {
      toast.error("Source and destination locations must be different");
      return;
    }
    setSaving(true);
    try {
      const r = await postFGIMS("transfer", {
        ...form,
        product_id: Number(form.product_id),
        from_location_id: Number(form.from_location_id),
        to_location_id: Number(form.to_location_id),
        quantity: Number(form.quantity),
      });
      toast.success(`Transfer completed · ${r.transfer_id}`);
      setForm((s) => ({ ...s, product_id: "", quantity: "", party_name: "", reference: "", remarks: "" }));
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="INTER-WAREHOUSE MOVEMENT"
        title="Stock movement & transfer"
        subtitle="Record purchase receipts (IN), rejection/rework/other issues (OUT), or paired location transfers."
      />

      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setMode("transfer")} className={mode === "transfer" ? btnPrimary : btnSecondary}><ArrowLeftRight size={13}/> Location transfer</button>
        <button type="button" onClick={() => setMode("movement")} className={mode === "movement" ? btnPrimary : btnSecondary}><ArrowDownToLine size={13}/> Stock IN / OUT</button>
      </div>
      {mode === "movement" ? <div className="max-w-3xl"><Panel title="Stock IN / OUT entry" subtitle="IN = purchase/receipt; OUT = rejection, rework, person, party or other stock movement. New location names are created inline.">
        <form onSubmit={submitMovement} className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Nature"><select className={selectClass} value={movement.direction} onChange={e=>{setMove("direction",e.target.value); if(e.target.value === "OUT") setMove("source","REJECTION"); else setMove("source","PURCHASE");}}><option value="IN">IN · Stock received</option><option value="OUT">OUT · Stock issued</option></select></Field>
          <Field label="OUT type"><select className={selectClass} value={movement.source} onChange={e=>setMove("source",e.target.value)} disabled={movement.direction === "IN"}><option value="PURCHASE">Purchase / Receipt</option><option value="REJECTION">Rejection</option><option value="REWORK">Rework</option><option value="PARTY">Party</option><option value="PERSON">Person</option><option value="OTHER">Other</option></select></Field>
          <Field label="Date"><input required type="date" className={inputClass} value={movement.transaction_date} onChange={e=>setMove("transaction_date",e.target.value)}/></Field>
          <div className="sm:col-span-2 rounded border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2"><b className="text-xs">Product lines</b><button type="button" className={btnSecondary} onClick={()=>setMovement(s=>({...s,items:[...s.items,{product:"",quantity:""}]}))}>+ Add item</button></div>
            <div className="space-y-2 p-3">{movement.items.map((line,index)=><div key={index} className="grid grid-cols-[1fr_140px_auto] gap-2"><input required type="number" min="1" className={inputClass} value={line.product} onChange={e=>setMovement(s=>({...s,items:s.items.map((x,i)=>i===index?{...x,product:e.target.value}:x)}))} placeholder="Product master ID"/><input required type="number" min="1" step="1" className={inputClass} value={line.quantity} onChange={e=>setMovement(s=>({...s,items:s.items.map((x,i)=>i===index?{...x,quantity:e.target.value}:x)}))} placeholder="Qty"/><button type="button" disabled={movement.items.length===1} className={btnSecondary} onClick={()=>setMovement(s=>({...s,items:s.items.filter((_,i)=>i!==index)}))}>Remove</button></div>)}</div>
          </div>
          <Field label={movement.direction === "IN" ? "Received From / Location" : "Issued To / Location"} hint="Choose existing or type a new party/person/department name"><input required list="fgims-location-options" className={inputClass} value={movement.location_name} onChange={e=>setMove("location_name",e.target.value)} placeholder="e.g. Rejection Dept / Supplier / Person"/><datalist id="fgims-location-options">{locations.map(l=><option key={l.id} value={l.name}/>)}</datalist></Field>
          <Field label="Party / Person (optional)"><input className={inputClass} value={movement.party_name} onChange={e=>setMove("party_name",e.target.value)} placeholder="Counterparty name"/></Field>
          <Field label="Reference (optional)"><input className={inputClass} value={movement.reference} onChange={e=>setMove("reference",e.target.value)}/></Field>
          <Field label="Remarks (optional)"><input className={inputClass} value={movement.remarks} onChange={e=>setMove("remarks",e.target.value)}/></Field>
          <div className="sm:col-span-2 border-t border-slate-100 pt-3"><button type="submit" disabled={saving} className={btnPrimary}>{movement.direction === "IN" ? <ArrowDownToLine size={13}/> : <ArrowUpFromLine size={13}/>} {saving ? "Saving..." : `Submit Stock ${movement.direction}`}</button></div>
        </form>
      </Panel></div> : <div className="max-w-3xl">
        <Panel title="Create stock transfer" subtitle="Both ledger entries are recorded in a single transaction">
          <form onSubmit={submit} className="grid gap-3.5 sm:grid-cols-2">
            <Field label="Product ID" hint="Numeric master ID">
              <input
                required
                type="number"
                min="1"
                className={inputClass}
                value={form.product_id}
                onChange={(e) => set("product_id", e.target.value)}
                placeholder="e.g. 102"
              />
            </Field>
            <Field label="Quantity (whole number)">
              <input
                required
                type="number"
                min="1"
                step="1"
                className={inputClass}
                value={form.quantity}
                onChange={(e) => set("quantity", e.target.value)}
                placeholder="0"
              />
            </Field>
            <Field label="From location (Source)">
              <select
                required
                className={selectClass}
                value={form.from_location_id}
                onChange={(e) => set("from_location_id", e.target.value)}
              >
                <option value="">Select source location</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="To location (Destination)">
              <select
                required
                className={selectClass}
                value={form.to_location_id}
                onChange={(e) => set("to_location_id", e.target.value)}
              >
                <option value="">Select destination location</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Transfer date">
              <input
                required
                type="date"
                className={inputClass}
                value={form.transaction_date}
                onChange={(e) => set("transaction_date", e.target.value)}
              />
            </Field>
            <Field label="Party name (optional)">
              <input
                className={inputClass}
                value={form.party_name}
                onChange={(e) => set("party_name", e.target.value)}
                placeholder="Optional party reference"
              />
            </Field>
            <Field label="Reference (optional)">
              <input
                className={inputClass}
                value={form.reference}
                onChange={(e) => set("reference", e.target.value)}
                placeholder="Transfer slip / vehicle no."
              />
            </Field>
            <Field label="Remarks (optional)">
              <input
                className={inputClass}
                value={form.remarks}
                onChange={(e) => set("remarks", e.target.value)}
                placeholder="Optional transfer note"
              />
            </Field>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 sm:col-span-2">
              <button type="submit" disabled={saving} className={btnPrimary}>
                <ArrowLeftRight size={13} />
                {saving ? "Processing transfer..." : "Confirm transfer"}
              </button>
              <button
                type="button"
                className={btnSecondary}
                onClick={() =>
                  setForm((s) => ({ ...s, product_id: "", quantity: "", party_name: "", reference: "", remarks: "" }))
                }
              >
                <RotateCcw size={13} /> Reset fields
              </button>
            </div>
          </form>
        </Panel>
      </div>}
    </>
  );
}
