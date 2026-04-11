import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  loans, purchases, customers, getCustomer, formatCurrency,
} from "@/data/dummy";
import { Search, Plus, Filter } from "lucide-react";

type TxType = "all" | "loan" | "purchase";

export default function Transactions() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TxType>("all");
  const [newTxOpen, setNewTxOpen] = useState(false);
  const [newTxType, setNewTxType] = useState<"loan" | "purchase">("loan");

  const allTx = [
    ...loans.map(l => ({ ...l, txType: "loan" as const, date: l.startDate, amount: l.loanAmount, customerName: getCustomer(l.customerId)?.fullName || "" })),
    ...purchases.map(p => ({ ...p, txType: "purchase" as const, date: p.purchaseDate, amount: p.totalAmount, customerName: getCustomer(p.customerId)?.fullName || "" })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const filtered = allTx.filter(tx => {
    if (typeFilter !== "all" && tx.txType !== typeFilter) return false;
    if (search && !tx.id.toLowerCase().includes(search.toLowerCase()) && !tx.customerName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading">Transactions</h1>
          <p className="text-sm text-muted-foreground">All loans and purchases</p>
        </div>
        <Dialog open={newTxOpen} onOpenChange={setNewTxOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1" /> New Transaction</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="font-heading">New Transaction</DialogTitle></DialogHeader>
            <Tabs value={newTxType} onValueChange={v => setNewTxType(v as "loan" | "purchase")}>
              <TabsList className="w-full">
                <TabsTrigger value="loan" className="flex-1">Loan</TabsTrigger>
                <TabsTrigger value="purchase" className="flex-1">Purchase</TabsTrigger>
              </TabsList>
              <TabsContent value="loan" className="space-y-3 mt-3">
                <div><Label>Customer Phone / Aadhaar</Label><Input placeholder="Search customer..." /></div>
                <p className="text-xs text-muted-foreground">Customer not found? <button className="text-primary underline">Add new customer</button></p>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Metal Type</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="gold">Gold</SelectItem><SelectItem value="silver">Silver</SelectItem></SelectContent></Select></div>
                  <div><Label>Purity</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="24K">24K</SelectItem><SelectItem value="22K">22K</SelectItem><SelectItem value="18K">18K</SelectItem><SelectItem value="925">925 Silver</SelectItem></SelectContent></Select></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Weight (grams)</Label><Input type="number" placeholder="0" /></div>
                  <div><Label>Loan Amount (₹)</Label><Input type="number" placeholder="0" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Interest Rate (%)</Label><Input type="number" placeholder="12" /></div>
                  <div><Label>Tenure (months)</Label><Input type="number" placeholder="6" /></div>
                </div>
                <div><Label>Notes</Label><Input placeholder="Optional notes" /></div>
                <Button className="w-full" onClick={() => setNewTxOpen(false)}>Create Loan</Button>
              </TabsContent>
              <TabsContent value="purchase" className="space-y-3 mt-3">
                <div><Label>Customer Phone / Aadhaar</Label><Input placeholder="Search customer..." /></div>
                <p className="text-xs text-muted-foreground">Customer not found? <button className="text-primary underline">Add new customer</button></p>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Item Type</Label><Input placeholder="Chain, Ring..." /></div>
                  <div><Label>Metal</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="gold">Gold</SelectItem><SelectItem value="silver">Silver</SelectItem></SelectContent></Select></div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Purity</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="24K">24K</SelectItem><SelectItem value="22K">22K</SelectItem><SelectItem value="18K">18K</SelectItem></SelectContent></Select></div>
                  <div><Label>Weight (g)</Label><Input type="number" placeholder="0" /></div>
                  <div><Label>Making (₹)</Label><Input type="number" placeholder="0" /></div>
                </div>
                <div><Label>Payment Mode</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="cash">Cash</SelectItem><SelectItem value="UPI">UPI</SelectItem><SelectItem value="part">Part Payment</SelectItem></SelectContent></Select></div>
                <Button className="w-full" onClick={() => setNewTxOpen(false)}>Create Purchase</Button>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by ID or customer name..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={typeFilter} onValueChange={v => setTypeFilter(v as TxType)}>
          <SelectTrigger className="w-40"><Filter className="h-3 w-3 mr-2" /><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="loan">Loans</SelectItem>
            <SelectItem value="purchase">Purchases</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <p className="p-6 text-center text-muted-foreground">No transactions found</p>
          ) : (
            filtered.map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-4 border-b last:border-0 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <Badge variant={tx.txType === "loan" ? "outline" : "secondary"} className="text-xs w-20 justify-center">
                    {tx.txType === "loan" ? "Loan" : "Purchase"}
                  </Badge>
                  <div>
                    <p className="text-sm font-medium">{tx.customerName}</p>
                    <p className="text-xs text-muted-foreground">{tx.id} · {tx.date}</p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-3">
                  <div>
                    <p className="text-sm font-medium">{formatCurrency(tx.amount)}</p>
                    {tx.txType === "loan" && "status" in tx && (
                      <Badge variant={(tx as any).status === "overdue" ? "destructive" : "outline"} className="text-[10px]">
                        {(tx as any).status}
                      </Badge>
                    )}
                  </div>
                  <Button size="sm" variant="ghost">View</Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
