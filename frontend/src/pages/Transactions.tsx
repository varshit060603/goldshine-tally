import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Filter, Eye } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  api,
  formatCurrency,
  formatDate,
  toUiCustomer,
  toUiLoan,
  toUiPurchase,
  toUiLoanPayment,
  toUiPurchasePayment,
  type CustomerOut,
  type UiLoan,
  type UiPurchase,
} from "@/lib/api";

type TxType = "all" | "loan" | "purchase";

type TxRow = {
  id: string;
  txType: "loan" | "purchase";
  date: string;
  amount: number;
  status?: string;
  customerName: string;
  raw: UiLoan | UiPurchase;
};

export default function Transactions() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TxType>("all");
  const [viewTx, setViewTx] = useState<TxRow | null>(null);

  const { data: customers = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: () => api.listCustomers(),
  });
  const { data: loansRaw = [] } = useQuery({
    queryKey: ["loans"],
    queryFn: () => api.listLoans(),
  });
  const { data: purchasesRaw = [] } = useQuery({
    queryKey: ["purchases"],
    queryFn: () => api.listPurchases(),
  });

  // Fetch detail (with payments) only when a row is opened.
  const detailKey = viewTx ? [viewTx.txType, viewTx.id] : ["idle"];
  const { data: detail, isLoading: detailLoading } = useQuery({
    queryKey: ["tx-detail", ...detailKey],
    queryFn: async () => {
      if (!viewTx) return null;
      if (viewTx.txType === "loan") {
        return await api.getLoan(viewTx.id);
      }
      return await api.getPurchase(viewTx.id);
    },
    enabled: !!viewTx,
  });

  const custMap = new Map<string, string>();
  (customers as CustomerOut[]).forEach((c) => custMap.set(c.id, toUiCustomer(c).fullName));

  const loans = (loansRaw as any[]).map(toUiLoan);
  const purchases = (purchasesRaw as any[]).map(toUiPurchase);

  const allTx: TxRow[] = [
    ...loans.map((l) => ({
      id: String(l.id || ""),
      txType: "loan" as const,
      date: String(l.startDate || ""),
      amount: Number(l.loanAmount || 0),
      status: l.status,
      customerName: String(l.customerName || custMap.get(l.customerId) || "—"),
      raw: l,
    })),
    ...purchases.map((p) => ({
      id: String(p.id || ""),
      txType: "purchase" as const,
      date: String(p.purchaseDate || ""),
      amount: Number(p.totalAmount || 0),
      status: undefined as string | undefined,
      customerName: String(p.customerName || custMap.get(p.customerId) || "—"),
      raw: p,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const searchLower = search.trim().toLowerCase();
  const filtered = allTx.filter((tx) => {
    if (typeFilter !== "all" && tx.txType !== typeFilter) return false;
    if (searchLower) {
      const haystack = `${tx.id} ${tx.customerName}`.toLowerCase();
      if (!haystack.includes(searchLower)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading">Transactions</h1>
          <p className="text-sm text-muted-foreground">All loans and purchases</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" /> New Transaction
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate("/new-loan")}>New Loan</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/new-purchase")}>New Purchase</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by ID or customer name..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as TxType)}>
          <SelectTrigger className="w-40">
            <Filter className="h-3 w-3 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="loan">Loans</SelectItem>
            <SelectItem value="purchase">Purchases</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <p className="p-6 text-center text-muted-foreground">No transactions found</p>
          ) : (
            filtered.map((tx) => (
              <div
                key={`${tx.txType}-${tx.id}`}
                className="flex items-center justify-between p-4 border-b last:border-0 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Badge variant={tx.txType === "loan" ? "outline" : "secondary"} className="text-xs w-20 justify-center">
                    {tx.txType === "loan" ? "Loan" : "Purchase"}
                  </Badge>
                  <div>
                    <p className="text-sm font-medium">{tx.customerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {tx.id.slice(0, 8)} · {formatDate(tx.date)}
                    </p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-3">
                  <div>
                    <p className="text-sm font-medium">{formatCurrency(tx.amount)}</p>
                    {tx.status && (
                      <Badge variant={tx.status === "overdue" ? "destructive" : "outline"} className="text-[10px]">
                        {tx.status}
                      </Badge>
                    )}
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => setViewTx(tx)}>
                    <Eye className="h-3.5 w-3.5 mr-1" /> View
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!viewTx} onOpenChange={(o) => !o && setViewTx(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {viewTx?.txType === "loan" ? "Loan" : "Purchase"} Details
            </DialogTitle>
          </DialogHeader>

          {detailLoading || !detail ? (
            <p className="text-sm text-muted-foreground p-4">Loading…</p>
          ) : viewTx?.txType === "loan" ? (
            <LoanDetail data={detail} customerName={viewTx.customerName} />
          ) : (
            <PurchaseDetail data={detail} customerName={viewTx!.customerName} />
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setViewTx(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
      <p className="text-sm">{value ?? "—"}</p>
    </div>
  );
}

function LoanDetail({ data, customerName }: { data: any; customerName: string }) {
  const l = toUiLoan(data);
  const payments = (data.payments || []).map(toUiLoanPayment);
  const totalDue =
    (data.balance_due ?? Number(l.loanAmount) + Number(data.total_interest_due || 0) - Number(l.totalPaid)) || 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Field label="Loan ID" value={l.id.slice(0, 8)} />
        <Field label="Customer" value={customerName} />
        <Field label="Status" value={<Badge variant={l.status === "overdue" ? "destructive" : "outline"}>{l.status}</Badge>} />
        <Field label="Metal" value={`${l.collateralMetal} ${l.collateralPurity.toUpperCase()}`} />
        <Field label="Weight" value={`${l.collateralWeightGrams}g`} />
        <Field label="Rate/gram" value={formatCurrency(l.ratePerGram || 0)} />
        <Field label="Collateral Value" value={formatCurrency(l.collateralValue)} />
        <Field label="Loan Amount" value={formatCurrency(l.loanAmount)} />
        <Field label="Interest" value={`${l.interestRatePercent}% / month (${l.interestType})`} />
        <Field label="Tenure" value={`${l.tenureMonths} months`} />
        <Field label="Start Date" value={formatDate(l.startDate)} />
        <Field label="Due Date" value={formatDate(l.dueDate)} />
        <Field label="Interest Due" value={formatCurrency(Number(data.total_interest_due || 0))} />
        <Field label="Paid So Far" value={<span className="text-success">{formatCurrency(l.totalPaid)}</span>} />
        <Field
          label="Balance Due"
          value={<span className={totalDue > 0 ? "text-destructive font-medium" : "text-success"}>{formatCurrency(totalDue)}</span>}
        />
      </div>
      {l.notes && (
        <>
          <Separator />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Notes</p>
            <p className="text-sm">{l.notes}</p>
          </div>
        </>
      )}
      <Separator />
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
          Payments ({payments.length})
        </p>
        {payments.length === 0 ? (
          <p className="text-xs text-muted-foreground">No payments yet</p>
        ) : (
          <div className="border rounded-lg divide-y">
            {payments.map((p: any) => (
              <div key={p.id} className="flex justify-between p-2 text-sm">
                <div>
                  <p className="font-medium">{formatCurrency(p.totalPaid)}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(p.paymentDate)} · {p.paymentMode}
                  </p>
                </div>
                {(p.principalPaid > 0 || p.interestPaid > 0) && (
                  <div className="text-right text-xs text-muted-foreground">
                    P: {formatCurrency(p.principalPaid)} · I: {formatCurrency(p.interestPaid)}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PurchaseDetail({ data, customerName }: { data: any; customerName: string }) {
  const p = toUiPurchase(data);
  const payments = (data.payments || []).map(toUiPurchasePayment);
  const due = (data.balance_due ?? Number(p.totalAmount) - Number(p.paidAmount)) || 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Field label="Purchase ID" value={p.id.slice(0, 8)} />
        <Field label="Customer" value={customerName} />
        <Field label="Item Type" value={p.itemType} />
        <Field label="Metal" value={`${p.metalType} ${p.purity.toUpperCase()}`} />
        <Field label="Weight" value={`${p.weightGrams}g`} />
        <Field label="Rate/gram" value={formatCurrency(p.ratePerGram)} />
        <Field label="Making Charges" value={formatCurrency(p.makingCharges)} />
        <Field label="Total Amount" value={formatCurrency(p.totalAmount)} />
        <Field label="Payment Mode" value={p.paymentMode} />
        <Field label="Purchase Date" value={formatDate(p.purchaseDate)} />
        <Field label="Paid So Far" value={<span className="text-success">{formatCurrency(p.paidAmount)}</span>} />
        <Field
          label="Balance Due"
          value={<span className={due > 0 ? "text-destructive font-medium" : "text-success"}>{formatCurrency(due)}</span>}
        />
      </div>
      {p.notes && (
        <>
          <Separator />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Notes</p>
            <p className="text-sm">{p.notes}</p>
          </div>
        </>
      )}
      <Separator />
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
          Payments ({payments.length})
        </p>
        {payments.length === 0 ? (
          <p className="text-xs text-muted-foreground">No payments yet</p>
        ) : (
          <div className="border rounded-lg divide-y">
            {payments.map((pp: any) => (
              <div key={pp.id} className="flex justify-between p-2 text-sm">
                <p className="font-medium">{formatCurrency(pp.amountPaid)}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(pp.paymentDate)} · {pp.paymentMode}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
