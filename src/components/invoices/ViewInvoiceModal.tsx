
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { getInvoiceItems } from "../../services/invoiceItemService";
import type { Invoice, InvoiceItem } from "../../types/invoice";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}

function ViewInvoiceModal({
  isOpen,
  onClose,
  invoice,
}: Props) {
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !invoice) return;

    let cancelled = false;

    async function loadItems() {
      try {
        setLoading(true);

        const data = await getInvoiceItems(invoice!.id);

        if (!cancelled) {
          setItems(data);
        }
      } catch (error) {
        console.error("Failed to load invoice items:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadItems();

    return () => {
      cancelled = true;
    };
  }, [isOpen, invoice]);

  if (!isOpen || !invoice) return null;

  const formatAmount = (amount: number) =>
    amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl shadow-xl">

        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Invoice Preview
            </h2>
            <p className="text-sm text-slate-500">
              {invoice.invoice_number}
            </p>
          </div>

          <button onClick={onClose} title="Close preview">
            <X size={22} />
          </button>
        </div>

        <div className="p-8">
          <h1 className="text-3xl font-bold text-slate-900">
            WEGONA LOGISTICS
          </h1>
          <p className="text-sm text-slate-500">
            Logistics Management System
          </p>

          <div className="grid grid-cols-2 gap-8 mt-8">
            <div>
              <h3 className="font-semibold text-slate-700">
                Bill To
              </h3>
              <p>{invoice.customers?.customer_name ?? "—"}</p>
            </div>

            <div>
              <h3 className="font-semibold text-slate-700">
                Invoice Details
              </h3>
              <p>Invoice: {invoice.invoice_number}</p>
              <p>Date: {formatDate(invoice.invoice_date)}</p>
              <p>Due: {formatDate(invoice.due_date)}</p>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="font-semibold text-slate-700 mb-2">
              Trip Information
            </h3>

            <p>
              {invoice.trips
                ? `${invoice.trips.pickup_location} → ${invoice.trips.delivery_location}`
                : "—"}
            </p>
          </div>

          <div className="mt-8">
            <h3 className="font-semibold mb-3">
              Invoice Items
            </h3>

            {loading ? (
              <p>Loading invoice items...</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-3 text-left">Description</th>
                    <th className="p-3 text-right">Qty</th>
                    <th className="p-3 text-right">Unit Price</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="p-3">{item.description}</td>
                      <td className="p-3 text-right">{item.quantity}</td>
                      <td className="p-3 text-right">
                        {formatAmount(item.unit_price)}
                      </td>
                      <td className="p-3 text-right">
                        {formatAmount(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-8 ml-auto max-w-xs space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatAmount(invoice.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatAmount(invoice.tax_amount ?? 0)}</span>
            </div>

            <div className="flex justify-between border-t pt-3 font-bold text-lg">
              <span>Total</span>
              <span>{formatAmount(invoice.total_amount)}</span>
            </div>
          </div>

          <div className="mt-8">
            <span className="font-semibold">Payment Status: </span>
            <span className="capitalize">
              {invoice.payment_status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewInvoiceModal;
