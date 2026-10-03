import React, { useState } from 'react';
import { usePatient } from '../context/PatientContext';
import { Invoice } from '../types';
import {
  CreditCard,
  CheckCircle,
  AlertCircle,
  Download,
  Printer,
  ShieldCheck,
  Receipt,
  DollarSign,
  Split,
} from 'lucide-react';

export const BillingLedger: React.FC = () => {
  const { invoices, pendingBalanceTotal, payInvoice, patient, logAudit } = usePatient();
  const [selectedInvoiceForPay, setSelectedInvoiceForPay] = useState<Invoice | null>(null);
  const [payAmount, setPayAmount] = useState<number>(40);
  const [payMethod, setPayMethod] = useState<string>('HSA / FSA Card');
  const [selectedInvoiceForReceipt, setSelectedInvoiceForReceipt] = useState<Invoice | null>(null);

  const handleOpenPay = (inv: Invoice, amount: number) => {
    setSelectedInvoiceForPay(inv);
    setPayAmount(amount);
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceForPay) return;
    payInvoice(selectedInvoiceForPay.id, payAmount, payMethod);
    setSelectedInvoiceForPay(null);
  };

  const handleOpenReceipt = (inv: Invoice) => {
    setSelectedInvoiceForReceipt(inv);
    logAudit('VIEW_RECORD', `Receipt-${inv.id}`, `Patient generated itemized clinical receipt for ${inv.invoiceNumber}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E6F2F2]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-lg text-[#004D4D]">
                Billing History & Pending Balance Ledger
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#E6F2F2] text-[#004D4D]">
                ADA CDT Itemized
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B] mt-0.5">
              Transparent co-pay tracking, insurance claim processing, and split-payment management.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 bg-[#F8FAFA] text-[#004D4D] font-bold px-3 py-1.5 rounded-lg border border-[#C9DADA]">
              <ShieldCheck className="w-4 h-4 text-[#008080]" />
              <span>PCI-DSS Level 1 Secure</span>
            </span>
          </div>
        </div>

        {/* Ledger Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
          <div className="bg-[#F8FAFA] p-3.5 rounded-xl border border-[#C9DADA]">
            <div className="text-xs text-[#3E6B6B]">Total Outstanding Balance</div>
            <div className="text-2xl font-extrabold text-[#004D4D] tabular-nums mt-0.5">
              ${pendingBalanceTotal.toFixed(2)}
            </div>
            <div className="text-[10px] text-[#FF6F61] font-bold mt-1">
              {pendingBalanceTotal > 0 ? 'Action required: Invoice INV-0912' : 'All accounts settled'}
            </div>
          </div>

          <div className="bg-[#F8FAFA] p-3.5 rounded-xl border border-[#C9DADA]">
            <div className="text-xs text-[#3E6B6B]">Insurance Coverage Tier</div>
            <div className="text-base font-bold text-[#004D4D] mt-0.5">
              {patient.insuranceProvider}
            </div>
            <div className="text-[10px] text-[#3E6B6B] mt-1 font-mono">
              Policy: {patient.insurancePolicyNumber}
            </div>
          </div>

          <div className="bg-[#F8FAFA] p-3.5 rounded-xl border border-[#C9DADA]">
            <div className="text-xs text-[#3E6B6B]">HSA / FSA Pre-tax Eligible</div>
            <div className="text-base font-bold text-[#008080] mt-0.5">
              100% Qualified
            </div>
            <div className="text-[10px] text-[#3E6B6B] mt-1">
              Co-pays & Restorative procedures eligible
            </div>
          </div>
        </div>
      </div>

      {/* Pending Balance Callout Card (Matching PRD Section 4: Checkout: Ali Raza Total $120) */}
      {pendingBalanceTotal > 0 && (
        <div className="bg-white border-l-4 border-l-[#FF6F61] border border-[#C9DADA] rounded-xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-[#004D4D]">
                Pending Balance: Ali Raza
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-white border border-[#FF6F61] text-[#004D4D]">
                Pending Payment: ${pendingBalanceTotal}
              </span>
            </div>
            <p className="text-xs text-[#3E6B6B]">
              Total procedure cost: $120. Delta Dental covered $80 under preventive prophylaxis. Remaining co-pay: $40.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleOpenPay(invoices.find(i => i.status !== 'paid') || invoices[0], 40)}
              className="bg-[#008080] hover:bg-[#004D4D] text-white font-bold py-2 px-4 rounded-lg text-xs cursor-pointer transition-colors shadow-xs"
            >
              Pay in full ($40)
            </button>
            <button
              onClick={() => handleOpenPay(invoices.find(i => i.status !== 'paid') || invoices[0], 20)}
              className="border border-[#008080] text-[#004D4D] hover:bg-[#E6F2F2] font-semibold py-2 px-3 rounded-lg text-xs cursor-pointer transition-colors flex items-center gap-1"
            >
              <Split className="w-3.5 h-3.5" />
              <span>Split bill ($20 x 2)</span>
            </button>
          </div>
        </div>
      )}

      {/* Invoices Table (Matches PRD: Patient | Total | Paid | Balance | Status) */}
      <div className="bg-white border border-[#C9DADA] rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E6F2F2]">
          <div>
            <h3 className="font-bold text-base text-[#004D4D]">Itemized Statement Ledger</h3>
            <p className="text-xs text-[#3E6B6B]">
              Verified dental invoices with CDT procedural codes
            </p>
          </div>
          <span className="text-xs text-[#3E6B6B]">
            {invoices.length} Statements
          </span>
        </div>

        <div className="border border-[#C9DADA] rounded-lg overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#004D4D] text-white">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Invoice #</th>
                <th className="p-3">Description / Codes</th>
                <th className="p-3 text-right">Total</th>
                <th className="p-3 text-right">Insurance Paid</th>
                <th className="p-3 text-right">You Paid</th>
                <th className="p-3 text-right">Balance</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6F2F2]">
              {invoices.map(inv => (
                <tr key={inv.id} className="hover:bg-[#F8FAFA] transition-colors">
                  <td className="p-3 font-medium whitespace-nowrap">{inv.date}</td>
                  <td className="p-3 font-mono font-bold text-[#004D4D] whitespace-nowrap">
                    {inv.invoiceNumber}
                  </td>
                  <td className="p-3 max-w-xs">
                    <div className="font-medium text-[#004D4D]">
                      {inv.items.map(item => item.description).join(', ')}
                    </div>
                    <div className="text-[10px] text-[#3E6B6B] font-mono mt-0.5">
                      {inv.items.map(item => `${item.cdtCode}`).join(' · ')}
                    </div>
                  </td>
                  <td className="p-3 text-right font-mono font-bold text-[#004D4D] tabular-nums">
                    ${inv.total.toFixed(2)}
                  </td>
                  <td className="p-3 text-right font-mono text-emerald-700 tabular-nums">
                    -${inv.insuranceCovered.toFixed(2)}
                  </td>
                  <td className="p-3 text-right font-mono text-[#008080] tabular-nums">
                    ${inv.patientPaid.toFixed(2)}
                  </td>
                  <td className="p-3 text-right font-mono font-bold tabular-nums">
                    <span className={inv.balanceRemaining > 0 ? 'text-[#FF6F61]' : 'text-[#004D4D]'}>
                      ${inv.balanceRemaining.toFixed(2)}
                    </span>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        inv.status === 'paid'
                          ? 'bg-[#E6F2F2] text-[#004D4D]'
                          : 'bg-white border border-[#FF6F61] text-[#004D4D]'
                      }`}
                    >
                      {inv.status === 'paid' ? 'Paid' : 'Pending Payment'}
                    </span>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap space-x-2">
                    {inv.balanceRemaining > 0 ? (
                      <button
                        onClick={() => handleOpenPay(inv, inv.balanceRemaining)}
                        className="bg-[#008080] hover:bg-[#004D4D] text-white px-2.5 py-1 rounded text-xs font-semibold cursor-pointer"
                      >
                        Pay ${inv.balanceRemaining}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleOpenReceipt(inv)}
                        className="text-[#008080] hover:text-[#004D4D] underline font-bold cursor-pointer"
                      >
                        Receipt
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Processing Modal */}
      {selectedInvoiceForPay && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full border border-[#008080] shadow-2xl overflow-hidden">
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#E6F2F2]" />
                <h3 className="font-bold text-base">Secure Checkout</h3>
              </div>
              <button
                onClick={() => setSelectedInvoiceForPay(null)}
                className="text-white hover:text-[#E6F2F2]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleProcessPayment} className="p-6 space-y-4 text-xs">
              <div className="bg-[#E6F2F2] p-3.5 rounded-xl border border-[#008080] flex justify-between items-center">
                <div>
                  <div className="text-[11px] text-[#3E6B6B]">Paying Statement:</div>
                  <div className="font-bold text-sm text-[#004D4D]">
                    {selectedInvoiceForPay.invoiceNumber}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#3E6B6B]">Amount Due:</div>
                  <div className="font-bold text-lg text-[#004D4D] font-mono tabular-nums">
                    ${payAmount.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block font-bold text-[#004D4D] mb-1.5">
                  Select Payment Method:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['HSA / FSA Card', 'Visa / MC (·8812)', 'Apple Pay'].map(method => (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setPayMethod(method)}
                      className={`p-2 rounded-lg border text-center text-xs font-semibold cursor-pointer transition-colors ${
                        payMethod === method
                          ? 'bg-[#008080] text-white border-[#008080]'
                          : 'bg-[#F8FAFA] text-[#004D4D] border-[#C9DADA] hover:bg-[#E6F2F2]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-[#F8FAFA] rounded-lg border border-[#C9DADA] space-y-1">
                <div className="flex justify-between text-[#3E6B6B]">
                  <span>Subtotal:</span>
                  <span className="font-mono text-[#004D4D]">${payAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#3E6B6B]">
                  <span>Processing Fee:</span>
                  <span className="font-mono text-[#008080]">$0.00 (Waived)</span>
                </div>
                <div className="flex justify-between font-bold text-[#004D4D] pt-1 border-t border-[#C9DADA]">
                  <span>Total Charge:</span>
                  <span className="font-mono">${payAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-[10px] text-[#3E6B6B] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#008080]" />
                <span>Encrypted 256-bit SSL transaction. Instant receipt generated.</span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#008080] hover:bg-[#004D4D] text-white py-2.5 rounded-lg font-bold cursor-pointer"
                >
                  Confirm Payment of ${payAmount.toFixed(2)}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceForPay(null)}
                  className="px-4 py-2.5 border border-[#C9DADA] rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Itemized Receipt Modal */}
      {selectedInvoiceForReceipt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full border border-[#004D4D] shadow-2xl overflow-hidden">
            <div className="bg-[#004D4D] text-white p-4 flex items-center justify-between no-print">
              <h3 className="font-bold text-sm">Official Dental Receipt</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="bg-[#008080] hover:bg-[#004D4D] text-white px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  onClick={() => setSelectedInvoiceForReceipt(null)}
                  className="text-white hover:text-[#E6F2F2]"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs font-sans">
              <div className="border-b border-[#004D4D] pb-3 text-center">
                <h2 className="font-extrabold text-base text-[#004D4D]">DentCare Dental Clinic</h2>
                <p className="text-[11px] text-[#3E6B6B]">
                  428 Medical Center Dr, Suite 300 · Tax ID: 94-8812903
                </p>
                <p className="font-bold text-[#008080] mt-1">RECEIPT #{selectedInvoiceForReceipt.invoiceNumber}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#F8FAFA] p-3 rounded border border-[#C9DADA]">
                <div>
                  <span className="text-[#3E6B6B]">Patient: </span>
                  <span className="font-bold text-[#004D4D]">{patient.name}</span>
                </div>
                <div>
                  <span className="text-[#3E6B6B]">Date: </span>
                  <span>{selectedInvoiceForReceipt.date}</span>
                </div>
                <div>
                  <span className="text-[#3E6B6B]">Insurance: </span>
                  <span>{patient.insuranceProvider}</span>
                </div>
                <div>
                  <span className="text-[#3E6B6B]">Status: </span>
                  <span className="font-bold text-emerald-700">PAID IN FULL</span>
                </div>
              </div>

              {/* Items */}
              <div className="border border-[#C9DADA] rounded-lg overflow-hidden">
                <table className="w-full text-[11px]">
                  <thead className="bg-[#E6F2F2] text-[#004D4D]">
                    <tr>
                      <th className="p-2 text-left">Code</th>
                      <th className="p-2 text-left">Description</th>
                      <th className="p-2 text-right">Fee</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6F2F2]">
                    {selectedInvoiceForReceipt.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-mono font-bold">{item.cdtCode}</td>
                        <td className="p-2">{item.description}</td>
                        <td className="p-2 text-right font-mono">${item.cost.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-[#C9DADA] pt-2 space-y-1 text-right font-mono">
                <div>Total Charged: ${selectedInvoiceForReceipt.total.toFixed(2)}</div>
                <div className="text-emerald-700">Insurance Remittance: -${selectedInvoiceForReceipt.insuranceCovered.toFixed(2)}</div>
                <div className="font-bold text-sm text-[#004D4D]">Patient Paid: ${selectedInvoiceForReceipt.patientPaid.toFixed(2)}</div>
              </div>

              <button
                onClick={() => setSelectedInvoiceForReceipt(null)}
                className="w-full bg-[#008080] hover:bg-[#004D4D] text-white py-2 rounded-lg font-bold text-xs cursor-pointer"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
