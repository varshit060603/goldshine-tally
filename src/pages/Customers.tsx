import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  customers, getCustomerLoans, getCustomerPurchases, getLoanPayments,
  formatCurrency, Customer,
} from "@/data/dummy";
import { Search, Plus, Phone, CreditCard, ArrowRight, User } from "lucide-react";

export default function Customers() {
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const filtered = search.length >= 2
    ? customers.filter(c =>
        c.phone.includes(search) ||
        c.aadhaarNumber.replace(/-/g, "").includes(search.replace(/-/g, "")) ||
        c.fullName.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  const customerLoans = selectedCustomer ? getCustomerLoans(selectedCustomer.id) : [];
  const customerPurchases = selectedCustomer ? getCustomerPurchases(selectedCustomer.id) : [];
  const totalDue = customerLoans.filter(l => l.status !== "closed").reduce((s, l) => s + (l.loanAmount - l.totalPaid), 0)
    + customerPurchases.reduce((s, p) => s + (p.totalAmount - p.paidAmount), 0);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading">Customers</h1>
          <p className="text-sm text-muted-foreground">Search by phone number or Aadhaar</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-1" /> Add Customer</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle className="font-heading">New Customer</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Full Name</Label><Input placeholder="Enter full name" /></div>
              <div><Label>Phone Number</Label><Input placeholder="10-digit mobile number" /></div>
              <div><Label>Aadhaar Number</Label><Input placeholder="XXXX-XXXX-XXXX" /></div>
              <div><Label>Address</Label><Input placeholder="Full address" /></div>
              <Button className="w-full" onClick={() => setAddOpen(false)}>Save Customer</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Enter phone number or Aadhaar number..."
          className="pl-10 text-base h-12"
          value={search}
          onChange={e => { setSearch(e.target.value); setSelectedCustomer(null); }}
        />
      </div>

      {/* Search results */}
      {search.length >= 2 && !selectedCustomer && (
        <Card>
          <CardContent className="p-0">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                <p>No customers found</p>
                <Button variant="outline" size="sm" className="mt-2" onClick={() => setAddOpen(true)}>
                  <Plus className="h-3 w-3 mr-1" /> Add New Customer
                </Button>
              </div>
            ) : (
              filtered.map(c => (
                <div key={c.id}
                  className="flex items-center justify-between p-4 border-b last:border-0 cursor-pointer hover:bg-muted/40 transition-colors"
                  onClick={() => setSelectedCustomer(c)}>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{c.fullName}</p>
                      <div className="flex gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>
                        <span className="flex items-center gap-1"><CreditCard className="h-3 w-3" />{c.aadhaarNumber}</span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* Customer Profile */}
      {selectedCustomer && (
        <div className="space-y-4">
          <Card className="border-primary/20">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-heading">{selectedCustomer.fullName}</h2>
                    <p className="text-sm text-muted-foreground">{selectedCustomer.phone} · {selectedCustomer.aadhaarNumber}</p>
                    <p className="text-xs text-muted-foreground">{selectedCustomer.address}</p>
                  </div>
                </div>
                {totalDue > 0 && (
                  <Badge variant="destructive" className="text-sm px-3 py-1">
                    Due: {formatCurrency(totalDue)}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground">Loans</p><p className="text-xl font-heading">{customerLoans.length}</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground">Purchases</p><p className="text-xl font-heading">{customerPurchases.length}</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-xs text-muted-foreground">Since</p><p className="text-xl font-heading">{selectedCustomer.createdAt.slice(0, 7)}</p></CardContent></Card>
          </div>

          {/* Loans */}
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-heading">Loans</CardTitle>
              <Button size="sm" variant="outline"><Plus className="h-3 w-3 mr-1" /> New Loan</Button>
            </CardHeader>
            <CardContent>
              {customerLoans.length === 0 ? <p className="text-sm text-muted-foreground">No loans</p> : (
                <div className="space-y-3">
                  {customerLoans.map(l => {
                    const due = l.loanAmount - l.totalPaid;
                    const payments = getLoanPayments(l.id);
                    const lastPayment = payments[payments.length - 1];
                    return (
                      <div key={l.id} className="border rounded-lg p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{l.id}</span>
                            <Badge variant={l.status === "overdue" ? "destructive" : l.status === "active" ? "outline" : "secondary"}>
                              {l.status}
                            </Badge>
                          </div>
                          <Button size="sm" variant="outline">Make Payment</Button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          <div><span className="text-muted-foreground">Collateral:</span> {l.collateralMetal} {l.collateralPurity} · {l.collateralWeightGrams}g</div>
                          <div><span className="text-muted-foreground">Loan:</span> {formatCurrency(l.loanAmount)}</div>
                          <div><span className="text-muted-foreground">Paid:</span> {formatCurrency(l.totalPaid)}</div>
                          <div><span className="text-muted-foreground">Due:</span> <span className={due > 0 ? "text-destructive font-medium" : ""}>{formatCurrency(due)}</span></div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {l.interestRatePercent}% {l.interestType} · {l.tenureMonths}mo · Due: {l.dueDate}
                          {lastPayment && <span> · Last payment: {lastPayment.paymentDate}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Purchases */}
          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-heading">Purchases</CardTitle>
              <Button size="sm" variant="outline"><Plus className="h-3 w-3 mr-1" /> New Purchase</Button>
            </CardHeader>
            <CardContent>
              {customerPurchases.length === 0 ? <p className="text-sm text-muted-foreground">No purchases</p> : (
                <div className="space-y-3">
                  {customerPurchases.map(p => {
                    const due = p.totalAmount - p.paidAmount;
                    return (
                      <div key={p.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{p.id}</span>
                            <Badge variant="secondary">{p.metalType} {p.purity}</Badge>
                          </div>
                          {due > 0 && <Button size="sm" variant="outline">Make Payment</Button>}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                          <div><span className="text-muted-foreground">Item:</span> {p.itemType}</div>
                          <div><span className="text-muted-foreground">Weight:</span> {p.weightGrams}g</div>
                          <div><span className="text-muted-foreground">Total:</span> {formatCurrency(p.totalAmount)}</div>
                          <div><span className="text-muted-foreground">Due:</span> <span className={due > 0 ? "text-destructive font-medium" : "text-success"}>{due > 0 ? formatCurrency(due) : "Paid"}</span></div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{p.purchaseDate} · {p.paymentMode}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Default state */}
      {search.length < 2 && !selectedCustomer && (
        <div className="text-center py-16 text-muted-foreground">
          <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-lg">Search for a customer to get started</p>
          <p className="text-sm">Enter at least 2 characters of phone, Aadhaar, or name</p>
        </div>
      )}
    </div>
  );
}
