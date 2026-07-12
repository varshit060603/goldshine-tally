import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Filter } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  api,
  formatCurrency,
  toUiCustomer,
  toUiLoan,
  toUiPurchase,
  type CustomerOut,
} from "@/lib/api";

type TxType = "all" | "loan" | "purchase";

export default function Transactions() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TxType>("all");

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

  const custMap = new Map<string, string>();
  (customers as CustomerOut[]).forEach((c) => custMap.set(c.id, toUiCustomer(c).fullName));

  const loans = (loansRaw as any[]).map(toUiLoan);
  const purchases = (purchasesRaw as any[]).map(toUiPurchase);

  const allTx = [
    ...loans.map((l) => ({
      id: l.id,
      txType: "loan" as const,
      date: l.startDate,
      amount: l.loanAmount,
      status: l.status,
      customerName: l.customerName || custMap.get(l.customerId) || "—",
    })),
    ...purchases.map((p) => ({
      id: p.id,
      txType: "purchase" as const,
      date: p.purchaseDate,
      amount: p.totalAmount,
      status: undefined as string | undefined,
      customerName: p.customerName || custMap.get(p.customerId) || "—",
    })),
  ].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const filtered = allTx.filter((tx) => {
    if (typeFilter !== "all" && tx.txType !== typeFilter) return false;
    if (
      search &&
      !tx.id.toLowerCase().includes(search.toLowerCase()) &&
      !tx.customerName.toLowerCase().includes(search.toLowerCase())
    )
      return false;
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
                      {tx.id} · {tx.date}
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
                  <Button size="sm" variant="ghost">
                    View
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
