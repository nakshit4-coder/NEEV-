import React, { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, Package, Plus, ShoppingCart, Truck } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../contexts/StoreContext';
import { InventoryItem, Vendor } from '../../../types';
import { addDaysISO, formatDateIN, formatINR, todayISO } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

interface Props extends ErpModuleProps {
  mode: 'procurement' | 'inventory';
}

export const ProcurementAndInventoryModule: React.FC<Props> = ({ mode, branchId, can }) => {
  const { user } = useAuth();
  const {
    db,
    createVendor,
    createPurchaseOrder,
    advancePurchaseOrder,
    addInventoryItem,
    adjustInventoryStock,
    issueMaterialToStudents,
  } = useStore();

  // Procurement state
  const [vendorForm, setVendorForm] = useState({
    name: '',
    category: 'Printing & Books' as Vendor['category'],
    contactPerson: '',
    phone: '',
    email: '',
    city: 'Sonipat',
    gstNumber: '',
  });
  const [poVendorId, setPoVendorId] = useState(db.vendors[0]?.id || '');
  const [poItemId, setPoItemId] = useState(db.inventoryItems[0]?.id || '');
  const [poQty, setPoQty] = useState(50);

  // Inventory state
  const [itemForm, setItemForm] = useState({
    sku: '',
    name: '',
    category: 'Study Modules' as InventoryItem['category'],
    uom: 'Set' as InventoryItem['uom'],
    storageLocation: 'Store Room A · Rack 2',
    purchaseCost: 450,
    sellingPrice: 600,
    currentStock: 25,
    minStockLevel: 15,
  });

  const [issueItemId, setIssueItemId] = useState(db.inventoryItems[0]?.id || '');
  const [issueBatchId, setIssueBatchId] = useState(db.batches[0]?.id || '');
  const [adjItemId, setAdjItemId] = useState(db.inventoryItems[0]?.id || '');
  const [adjDelta, setAdjDelta] = useState(-2);
  const [adjReason, setAdjReason] = useState('Damaged print / stock count verification');

  const items = useMemo(
    () => db.inventoryItems.filter((i) => branchId === 'all' || i.branchId === branchId),
    [db.inventoryItems, branchId]
  );

  const lowStockItems = useMemo(() => items.filter((i) => i.currentStock <= i.minStockLevel), [items]);
  const totalInventoryVal = useMemo(
    () => items.reduce((s, i) => s + i.currentStock * i.purchaseCost, 0),
    [items]
  );

  // ==========================
  // PROCUREMENT MODE
  // ==========================
  if (mode === 'procurement') {
    const pos = db.purchaseOrders.filter((p) => branchId === 'all' || p.branchId === branchId);
    const totalPayable = db.vendors.reduce((s, v) => s + v.outstandingPayable, 0);

    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Vendor & Purchase Order Lifecycle"
          title="Procurement, GRN & Accounts Payable"
          subtitle="PR → Approval → PO Issue → Goods Received (updates Inventory + AP Ledger) → Vendor Invoice → Bank Payment (clears AP)."
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <PortalStatCard label="Active Vendors" value={db.vendors.length} tone="blue" />
          <PortalStatCard label="Purchase Orders" value={pos.length} />
          <PortalStatCard label="Vendor AP Outstanding" value={formatINR(totalPayable)} tone="rose" />
          <PortalStatCard label="Pending Delivery (GRN)" value={pos.filter((p) => p.workflowStatus === 'PO Issued').length} tone="amber" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Purchase Orders Workflow" className="lg:col-span-8">
            <div className="space-y-3 text-xs">
              {pos.map((po) => {
                const vendor = db.vendors.find((v) => v.id === po.vendorId);
                return (
                  <div key={po.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-num font-bold text-[#0B1739] dark:text-white">{po.poNumber}</span>
                        <span className="mx-2 text-slate-300">|</span>
                        <span className="font-semibold">{vendor?.name || po.vendorId}</span>
                      </div>
                      <span className="font-mono-num font-bold">{formatINR(po.totalAmount)}</span>
                    </div>
                    <p className="text-slate-500">
                      {po.items.map((i) => `${i.description} × ${i.qty}`).join(', ')} · Expected {formatDateIN(po.expectedDate)}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="font-semibold text-[#2563EB]">Stage: {po.workflowStatus}</span>
                      <div className="flex flex-wrap gap-1.5">
                        {po.workflowStatus === 'Purchase Request' && can('approve') && (
                          <button
                            onClick={() => advancePurchaseOrder(po.id, 'Approved', user?.name || 'Admin')}
                            className="px-2.5 py-1 rounded bg-blue-600 text-white font-semibold"
                          >
                            Approve PR
                          </button>
                        )}
                        {po.workflowStatus === 'Approved' && can('create') && (
                          <button
                            onClick={() => advancePurchaseOrder(po.id, 'PO Issued', user?.name || 'Admin')}
                            className="px-2.5 py-1 rounded bg-[#0B1739] text-white font-semibold"
                          >
                            Issue PO
                          </button>
                        )}
                        {po.workflowStatus === 'PO Issued' && can('edit') && (
                          <button
                            onClick={() => advancePurchaseOrder(po.id, 'Goods Received', user?.name || 'Storekeeper')}
                            className="px-2.5 py-1 rounded bg-amber-600 text-white font-semibold inline-flex items-center gap-1"
                          >
                            <Truck className="w-3 h-3" /> Receive Goods (GRN + GL)
                          </button>
                        )}
                        {po.workflowStatus === 'Goods Received' && can('edit') && (
                          <button
                            onClick={() => advancePurchaseOrder(po.id, 'Invoiced', user?.name || 'Accountant')}
                            className="px-2.5 py-1 rounded bg-slate-700 text-white font-semibold"
                          >
                            Record Vendor Bill
                          </button>
                        )}
                        {po.workflowStatus === 'Invoiced' && can('approve') && (
                          <button
                            onClick={() => advancePurchaseOrder(po.id, 'Paid', user?.name || 'Accountant')}
                            className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold"
                          >
                            Pay Vendor (Clear AP + GL)
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </PortalCard>

          <PortalCard title="Raise Purchase Request & Add Vendor" className="lg:col-span-4 space-y-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const invItem = db.inventoryItems.find((i) => i.id === poItemId);
                if (!invItem) return;
                createPurchaseOrder({
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                  vendorId: poVendorId,
                  requestedBy: user?.name || 'Staff',
                  requestDate: todayISO(),
                  expectedDate: addDaysISO(7),
                  items: [{ inventoryItemId: invItem.id, description: invItem.name, qty: Number(poQty), unitCost: invItem.purchaseCost }],
                  totalAmount: Number(poQty) * invItem.purchaseCost,
                });
              }}
              className="space-y-3 text-xs"
            >
              <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-[#2563EB]" /> New Purchase Request
              </p>
              <select
                value={poVendorId}
                onChange={(e) => setPoVendorId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.vendors.map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
              <select
                value={poItemId}
                onChange={(e) => setPoItemId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.inventoryItems.map((it) => (
                  <option key={it.id} value={it.id}>{it.name} ({formatINR(it.purchaseCost)}/{it.uom})</option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={poQty}
                onChange={(e) => setPoQty(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
              />
              <button type="submit" disabled={!can('create')} className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Raise Purchase Request
              </button>
            </form>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!vendorForm.name.trim()) return;
                createVendor(vendorForm);
                setVendorForm({ ...vendorForm, name: '', contactPerson: '', phone: '', email: '' });
              }}
              className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
            >
              <p className="font-bold">Register New Vendor</p>
              <input
                required
                placeholder="Vendor Business Name"
                value={vendorForm.name}
                onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Contact Person"
                  value={vendorForm.contactPerson}
                  onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  required
                  placeholder="Phone"
                  value={vendorForm.phone}
                  onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button type="submit" disabled={!can('create')} className="w-full h-8 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold">
                Add Vendor
              </button>
            </form>
          </PortalCard>
        </div>

        <PortalCard title="Approved Vendor Master & AP Balances">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">Vendor</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Contact</th>
                  <th className="py-2 pl-3 text-right">AP Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {db.vendors.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2 pr-3 font-semibold">{v.name} ({v.code})</td>
                    <td className="py-2 px-3 text-slate-500">{v.category}</td>
                    <td className="py-2 px-3">{v.contactPerson} · {v.phone}</td>
                    <td className="py-2 pl-3 text-right font-mono-num font-bold text-rose-600">{formatINR(v.outstandingPayable)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>
      </div>
    );
  }

  // ==========================
  // INVENTORY & STUDY MATERIAL ISSUE MODE
  // ==========================
  const batchStudents = db.students.filter((s) => s.batchId === issueBatchId && s.status === 'Active');

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Study Materials & Store Operations"
        title="Inventory Control & Batch Material Issuance"
        subtitle="Track printed modules, OMR sheets & stationery SKUs with non-negative stock enforcement, low-stock reorder alerts, and batch-wide student issuance."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard label="Tracked SKUs" value={items.length} tone="blue" />
        <PortalStatCard label="Inventory Valuation" value={formatINR(totalInventoryVal)} tone="emerald" />
        <PortalStatCard label="Low-Stock Alerts" value={lowStockItems.length} tone={lowStockItems.length > 0 ? 'rose' : 'default'} />
        <PortalStatCard label="Student Material Issues" value={db.materialIssues.length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <PortalCard title="Item Master & Stock Balances" className="lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">SKU & Item</th>
                  <th className="py-2 px-3">Storage</th>
                  <th className="py-2 px-3 text-right">Unit Cost</th>
                  <th className="py-2 px-3 text-right">On Hand</th>
                  <th className="py-2 pl-3 text-right">Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((it) => {
                  const low = it.currentStock <= it.minStockLevel;
                  return (
                    <tr key={it.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{it.name}</p>
                        <p className="font-mono-num text-[11px] text-slate-400">{it.sku} · {it.category}</p>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{it.storageLocation}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(it.purchaseCost)}</td>
                      <td className={`py-2.5 px-3 text-right font-mono-num font-bold ${low ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {it.currentStock} {it.uom}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        {low ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" /> Reorder (&le;{it.minStockLevel})
                          </span>
                        ) : (
                          <span className="text-slate-400">Healthy</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </PortalCard>

        <PortalCard title="Issue Study Materials & Stock Adjust" className="lg:col-span-4 space-y-5 text-xs">
          <div className="space-y-2.5">
            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" /> Issue Kit to Full Batch
            </p>
            <select
              value={issueItemId}
              onChange={(e) => setIssueItemId(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {items.map((it) => (
                <option key={it.id} value={it.id}>{it.name} ({it.currentStock} avail)</option>
              ))}
            </select>
            <select
              value={issueBatchId}
              onChange={(e) => setIssueBatchId(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {db.batches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <button
              disabled={!can('edit') || batchStudents.length === 0}
              onClick={() =>
                issueMaterialToStudents(
                  issueItemId,
                  batchStudents.map((s) => s.id),
                  issueBatchId,
                  user?.name || 'Inventory'
                )
              }
              className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold"
            >
              Issue to {batchStudents.length} Students in Batch
            </button>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <p className="font-bold flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-amber-600" /> Stock Adjustment / Write-off
            </p>
            <select
              value={adjItemId}
              onChange={(e) => setAdjItemId(e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {items.map((it) => (
                <option key={it.id} value={it.id}>{it.name}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                value={adjDelta}
                onChange={(e) => setAdjDelta(Number(e.target.value))}
                className="w-20 h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
              />
              <input
                value={adjReason}
                onChange={(e) => setAdjReason(e.target.value)}
                className="flex-1 h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <button
              disabled={!can('edit')}
              onClick={() =>
                adjustInventoryStock(adjItemId, Number(adjDelta), adjDelta < 0 ? 'Damage / Write-off' : 'Adjustment', adjReason, user?.name || 'Store')
              }
              className="w-full h-8 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold"
            >
              Post Stock Movement
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!itemForm.name.trim()) return;
              addInventoryItem({
                ...itemForm,
                sku: itemForm.sku || `SKU-${Math.floor(100 + Math.random() * 899)}`,
                branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                damagedQty: 0,
                allowNegativeOverride: false,
              });
              setItemForm({ ...itemForm, name: '', sku: '' });
            }}
            className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2"
          >
            <p className="font-bold flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> New Inventory SKU</p>
            <input
              required
              placeholder="Item Name"
              value={itemForm.name}
              onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button type="submit" disabled={!can('create')} className="w-full h-8 rounded-lg bg-emerald-600 text-white font-semibold">
              Add Item to Catalog
            </button>
          </form>
        </PortalCard>
      </div>

      <PortalCard title="Recent Stock Movement Ledger">
        <div className="overflow-x-auto max-h-60">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">Date & Ref</th>
                <th className="py-2 px-3">Item</th>
                <th className="py-2 px-3">Movement Type</th>
                <th className="py-2 px-3 text-right">Delta</th>
                <th className="py-2 pl-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {db.stockMovements.slice(0, 15).map((mv) => (
                <tr key={mv.id}>
                  <td className="py-2 pr-3 font-mono-num">{formatDateIN(mv.date)} · {mv.referenceCode}</td>
                  <td className="py-2 px-3 font-medium">{db.inventoryItems.find((i) => i.id === mv.inventoryItemId)?.name || mv.inventoryItemId}</td>
                  <td className="py-2 px-3">{mv.type}</td>
                  <td className={`py-2 px-3 text-right font-mono-num font-bold ${mv.quantityDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {mv.quantityDelta > 0 ? `+${mv.quantityDelta}` : mv.quantityDelta}
                  </td>
                  <td className="py-2 pl-3 text-slate-500">{mv.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PortalCard>
    </div>
  );
};
