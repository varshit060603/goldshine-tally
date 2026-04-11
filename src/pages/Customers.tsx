import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  customers, getCustomerLoans, getCustomerPurchases, getLoanPayments, getPurchasePayments,
  formatCurrency, Customer, Loan, Purchase, todayRate,
} from "@/data/dummy";
import {
  Search, Plus, Phone, CreditCard, ArrowRight, User, ArrowLeft,
  CheckCircle2, AlertTriangle, Clock, History, IndianRupee, Calendar, Scale, ChevronDown, ChevronUp,
} from "lucide-react";

export default function Customers() {
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [payLoanOpen, setPayLoanOpen] = useState<Loan | null>(null);
  const [payPurchaseOpen, setPayPurchaseOpen] = useState<Purchase | null>(null);
  const [newLoanOpen, setNewLoanOpen] = useState(false);
  const [newPurchaseOpen, setNewPurchaseOpen] = useState(false);
  const [expandedLoan, setExpandedLoan] = useState<string | null>(null);
  const [expandedPurchase, setExpandedPurchase] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState("cash");

  // Add customer form state
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAadhaar, setNewAadhaar] = useState("");
  const [newAddress, setNewAddress] = useState("");

  const filtered = search.length >= 2
    ? customers.filter(c =>
        c.phone.includes(search) ||
        c.aadhaarNumber.replace(/-/g, "").includes(search.replace(/-/g, "")) ||
        c.fullName.toLowerCase().includes(search.toLowerCase())
      )
    : customers;

  const customerLoans = selectedCustomer ? getCustomerLoans(selectedCustomer.id) : [];
  const customerPurchases = selectedCustomer ? getCustomerPurchases(selectedCustomer.id) : [];
  
  const activeLoans = customerLoans.filter(l => l.status !== "closed");
  const closedLoans = customerLoans.filter(l => l.status === "closed");
  
  const loansDue = activeLoans.reduce((s, l) => s + (l.loanAmount - l.totalPaid), 0);
  const purchasesDue = customerPurchases.reduce((s, p) => s + (p.totalAmount - p.paidAmount), 0);
  const totalDue = loansDue + purchasesDue;
  const totalPaidAllTime = customerLoans.reduce((s, l) => s + l.totalPaid, 0) + customerPurchases.reduce((s, p) => s + p.paidAmount, 0);

  const isOnTime = (loan: Loan) => {
    const payments = getLoanPayments(loan.id);
    if (payments.length === 0) return false;
    const lastPayment = new Date(payments[payments.length - 1].paymentDate);
    const now = new Date();
    const diffDays = (now.getTime() - lastPayment.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 35; // within ~1 month
  };

  const handleAddCustomer = () => {
    // Duplicate check
    const dupPhone = customers.find(c => c.phone === newPhone);
    const dupAadhaar = customers.find(c => c.aadhaarNumber.replace(/-/g, "") === newAadhaar.replace(/-/g, ""));
    if (dupPhone) {
      toast.error(`Duplicate phone! Already belongs to ${dupPhone.fullName}`);
      return;
    }
    if (dupAadhaar && newAadhaar.length > 0) {
      toast.error(`Duplicate Aadhaar! Already belongs to ${dupAadhaar.fullName}`);
      return;
    }
    if (!newName || !newPhone) {
      toast.error("Name and phone are required");
      return;
    }
    toast.success(`Customer "${newName}" added successfully!`);
    setAddOpen(false);
    setNewName(""); setNewPhone(""); setNewAadhaar(""); setNewAddress("");
  };

  const handleLoanPayment = () => {
    if (!payAmount || Number(payAmount) <= 0) { toast.error("Enter a valid amount"); return; }
    toast.success(`Payment of ${formatCurrency(Number(payAmount))} recorded for ${payLoanOpen?.id} via ${payMode}`);
    setPayLoanOpen(null);
    setPayAmount("");
    setPayMode("cash");
  };

  const handlePurchasePayment = () => {
    if (!payAmount || Number(payAmount) <= 0) { toast.error("Enter a valid amount"); return; }
    toast.success(`Payment of ${formatCurrency(Number(payAmount))} recorded for ${payPurchaseOpen?.id} via ${payMode}`);
    setPayPurchaseOpen(null);
    setPayAmount("");
    setPayMode("cash");
  };

  const handleNewLoan = () => {
    toast.success("New loan created successfully!");
    setNewLoanOpen(false);
  };

  const handleNewPurchase = () => {
    toast.success("New purchase recorded successfully!");
    setNewPurchaseOpen(false);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {selectedCustomer && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedCustomer(null)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <h1 className="text-2xl font-heading">{selectedCustomer ? selectedCustomer.fullName : "Customers"}</h1>
            <p className="text-sm text-muted-foreground">
              {selectedCustomer ? `${selectedCustomer.phone} · ${selectedCustomer.aadhaarNumber}` : "Search by phone, Aadhaar, or name"}
            </p>
          </div>
        </div>
        {!selectedCustomer && (
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-1" /> Add Customer</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-heading">New Customer</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Full Name *</Label><Input placeholder="Enter full name" value={newName} onChange={e => setNewName(e.target.value)} /></div>
                <div><Label>Phone Number *</Label><Input placeholder="10-digit mobile number" value={newPhone} onChange={e => setNewPhone(e.target.value)} /></div>
                <div><Label>Aadhaar Number</Label><Input placeholder="XXXX-XXXX-XXXX" value={newAadhaar} onChange={e => setNewAadhaar(e.target.value)} /></div>
                <div><Label>Address</Label><Input placeholder="Full address" value={newAddress} onChange={e => setNewAddress(e.target.value)} /></div>
                <p className="text-xs text-muted-foreground">Duplicate check runs on phone & Aadhaar automatically</p>
                <Button className="w-full" onClick={handleAddCustomer}>Save Customer</Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Search (show when no customer selected) */}
      {!selectedCustomer && (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Enter phone number, Aadhaar, or name..."
              className="pl-10 text-base h-12"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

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
                filtered.map(c => {
                  const cLoans = getCustomerLoans(c.id);
                  const cPurchases = getCustomerPurchases(c.id);
                  const cDue = cLoans.filter(l => l.status !== "closed").reduce((s, l) => s + (l.loanAmount - l.totalPaid), 0)
                    + cPurchases.reduce((s, p) => s + (p.totalAmount - p.paidAmount), 0);
                  return (
                    <div key={c.id}
                      className="flex items-center justify-between p-4 border-b last:border-0 cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => setSelectedCustomer(c)}>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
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
                      <div className="flex items-center gap-3">
                        <div className="text-right text-xs">
                          <p className="text-muted-foreground">{cLoans.length}L · {cPurchases.length}P</p>
                          {cDue > 0 && <p className="text-destructive font-medium">{formatCurrency(cDue)} due</p>}
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </>
      )}

      {/* ========== Customer Profile ========== */}
      {selectedCustomer && (
        <div className="space-y-4">
          {/* Profile card */}
          <Card className="border-primary/20">
            <CardContent className="p-5">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <User className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-heading">{selectedCustomer.fullName}</h2>
                    <p className="text-sm text-muted-foreground">{selectedCustomer.address}</p>
                    <p className="text-xs text-muted-foreground">Customer since {selectedCustomer.createdAt}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setNewLoanOpen(true)}>
                    <Plus className="h-3 w-3 mr-1" /> New Loan
                  </Button>
                  <Button size="sm" onClick={() => setNewPurchaseOpen(true)}>
                    <Plus className="h-3 w-3 mr-1" /> New Purchase
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Due amount bar */}
          {totalDue > 0 && (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                    <span className="text-sm font-medium">Total Outstanding</span>
                  </div>
                  <span className="text-xl font-heading text-destructive">{formatCurrency(totalDue)}</span>
                </div>
                <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                  <span>Loans: {formatCurrency(loansDue)}</span>
                  <span>Purchases: {formatCurrency(purchasesDue)}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <Card><CardContent className="p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Active Loans</p>
              <p className="text-xl font-heading">{activeLoans.length}</p>
            </CardContent></Card>
            <Card><CardContent className="p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Closed Loans</p>
              <p className="text-xl font-heading">{closedLoans.length}</p>
            </CardContent></Card>
            <Card><CardContent className="p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Purchases</p>
              <p className="text-xl font-heading">{customerPurchases.length}</p>
            </CardContent></Card>
            <Card><CardContent className="p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Paid</p>
              <p className="text-lg font-heading">{formatCurrency(totalPaidAllTime)}</p>
            </CardContent></Card>
            <Card><CardContent className="p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Due</p>
              <p className={`text-lg font-heading ${totalDue > 0 ? "text-destructive" : "text-success"}`}>{totalDue > 0 ? formatCurrency(totalDue) : "Clear"}</p>
            </CardContent></Card>
          </div>

          {/* Tabs for Loans and Purchases */}
          <Tabs defaultValue="loans">
            <TabsList className="w-full">
              <TabsTrigger value="loans" className="flex-1">
                Loans ({customerLoans.length})
              </TabsTrigger>
              <TabsTrigger value="purchases" className="flex-1">
                Purchases ({customerPurchases.length})
              </TabsTrigger>
            </TabsList>

            {/* ===== LOANS TAB ===== */}
            <TabsContent value="loans" className="space-y-3 mt-3">
              {customerLoans.length === 0 ? (
                <Card><CardContent className="p-8 text-center text-muted-foreground">
                  <Scale className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p>No loans yet</p>
                  <Button size="sm" variant="outline" className="mt-2" onClick={() => setNewLoanOpen(true)}>
                    <Plus className="h-3 w-3 mr-1" /> Create First Loan
                  </Button>
                </CardContent></Card>
              ) : (
                customerLoans.map(l => {
                  const due = l.loanAmount - l.totalPaid;
                  const payments = getLoanPayments(l.id);
                  const lastPayment = payments[payments.length - 1];
                  const onTime = isOnTime(l);
                  const expanded = expandedLoan === l.id;
                  const progress = Math.round((l.totalPaid / l.loanAmount) * 100);

                  return (
                    <Card key={l.id} className={l.status === "overdue" ? "border-destructive/30" : l.status === "closed" ? "border-muted opacity-75" : ""}>
                      <CardContent className="p-4 space-y-3">
                        {/* Header row */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium font-heading">{l.id}</span>
                            <Badge variant={l.status === "overdue" ? "destructive" : l.status === "active" ? "outline" : "secondary"}>
                              {l.status}
                            </Badge>
                            {l.status === "active" && (
                              <Badge variant="outline" className={`text-[10px] ${onTime ? "border-success/50 text-success" : "border-warning/50 text-warning"}`}>
                                {onTime ? <><CheckCircle2 className="h-2.5 w-2.5 mr-0.5" /> On time</> : <><Clock className="h-2.5 w-2.5 mr-0.5" /> Payment due</>}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {l.status !== "closed" && (
                              <Button size="sm" onClick={() => { setPayLoanOpen(l); setPayAmount(""); setPayMode("cash"); }}>
                                <IndianRupee className="h-3 w-3 mr-1" /> Pay
                              </Button>
                            )}
                            <Button size="sm" variant="ghost" onClick={() => setExpandedLoan(expanded ? null : l.id)}>
                              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </Button>
                          </div>
                        </div>

                        {/* Collateral + Amount summary */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                          <div className="space-y-0.5">
                            <p className="text-muted-foreground">Collateral</p>
                            <p className="font-medium">{l.collateralMetal} {l.collateralPurity} · {l.collateralWeightGrams}g</p>
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-muted-foreground">Loan Amount</p>
                            <p className="font-medium">{formatCurrency(l.loanAmount)}</p>
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-muted-foreground">Paid So Far</p>
                            <p className="font-medium text-success">{formatCurrency(l.totalPaid)}</p>
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-muted-foreground">Outstanding</p>
                            <p className={`font-medium ${due > 0 ? "text-destructive" : "text-success"}`}>
                              {due > 0 ? formatCurrency(due) : "Cleared"}
                            </p>
                          </div>
                        </div>

                        {/* Progress bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>Repayment progress</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
                          </div>
                        </div>

                        {/* Loan details row */}
                        <div className="flex gap-4 text-[11px] text-muted-foreground flex-wrap">
                          <span>{l.interestRatePercent}% {l.interestType}</span>
                          <span>{l.tenureMonths} months</span>
                          <span>Start: {l.startDate}</span>
                          <span>Due: {l.dueDate}</span>
                          {l.notes && <span>· {l.notes}</span>}
                        </div>

                        {/* Expanded: payment history */}
                        {expanded && (
                          <div className="pt-2">
                            <Separator className="mb-3" />
                            <div className="flex items-center gap-2 mb-2">
                              <History className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs font-medium">Payment History ({payments.length})</span>
                            </div>
                            {payments.length === 0 ? (
                              <p className="text-xs text-muted-foreground">No payments recorded yet</p>
                            ) : (
                              <div className="space-y-1.5">
                                {payments.map(p => (
                                  <div key={p.id} className="flex items-center justify-between text-xs bg-muted/30 rounded-md px-3 py-2">
                                    <div className="flex items-center gap-2">
                                      <Calendar className="h-3 w-3 text-muted-foreground" />
                                      <span>{p.paymentDate}</span>
                                      <Badge variant="outline" className="text-[9px] px-1.5">{p.paymentMode}</Badge>
                                    </div>
                                    <div className="flex gap-3">
                                      <span className="text-muted-foreground">P: {formatCurrency(p.principalPaid)}</span>
                                      <span className="text-muted-foreground">I: {formatCurrency(p.interestPaid)}</span>
                                      <span className="font-medium">{formatCurrency(p.totalPaid)}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                            {lastPayment && (
                              <p className="text-[10px] text-muted-foreground mt-2">
                                Last payment: {lastPayment.paymentDate} · Total payments: {formatCurrency(payments.reduce((s, p) => s + p.totalPaid, 0))}
                              </p>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            {/* ===== PURCHASES TAB ===== */}
            <TabsContent value="purchases" className="space-y-3 mt-3">
              {customerPurchases.length === 0 ? (
                <Card><CardContent className="p-8 text-center text-muted-foreground">
                  <IndianRupee className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p>No purchases yet</p>
                  <Button size="sm" variant="outline" className="mt-2" onClick={() => setNewPurchaseOpen(true)}>
                    <Plus className="h-3 w-3 mr-1" /> Record First Purchase
                  </Button>
                </CardContent></Card>
              ) : (
                customerPurchases.map(p => {
                  const due = p.totalAmount - p.paidAmount;
                  const payments = getPurchasePayments(p.id);
                  const expanded = expandedPurchase === p.id;

                  return (
                    <Card key={p.id}>
                      <CardContent className="p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium font-heading">{p.id}</span>
                            <Badge variant="secondary" className="capitalize">{p.metalType} {p.purity}</Badge>
                            <Badge variant="outline" className="text-[10px]">{p.itemType}</Badge>
                          </div>
                          <div className="flex items-center gap-2">
                            {due > 0 && (
                              <Button size="sm" onClick={() => { setPayPurchaseOpen(p); setPayAmount(""); setPayMode("cash"); }}>
                                <IndianRupee className="h-3 w-3 mr-1" /> Pay
                              </Button>
                            )}
                            {due <= 0 && <Badge className="bg-success/10 text-success border-success/20">Fully Paid</Badge>}
                            <Button size="sm" variant="ghost" onClick={() => setExpandedPurchase(expanded ? null : p.id)}>
                              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                          <div><p className="text-muted-foreground">Weight</p><p className="font-medium">{p.weightGrams}g</p></div>
                          <div><p className="text-muted-foreground">Rate</p><p className="font-medium">{formatCurrency(p.ratePerGram)}/g</p></div>
                          <div><p className="text-muted-foreground">Making</p><p className="font-medium">{formatCurrency(p.makingCharges)}</p></div>
                          <div><p className="text-muted-foreground">Total</p><p className="font-medium">{formatCurrency(p.totalAmount)}</p></div>
                          <div><p className="text-muted-foreground">Due</p><p className={`font-medium ${due > 0 ? "text-destructive" : "text-success"}`}>{due > 0 ? formatCurrency(due) : "₹0"}</p></div>
                        </div>

                        <div className="flex gap-3 text-[11px] text-muted-foreground">
                          <span>{p.purchaseDate}</span>
                          <span>{p.paymentMode}</span>
                          {p.notes && <span>· {p.notes}</span>}
                        </div>

                        {expanded && payments.length > 0 && (
                          <div className="pt-2">
                            <Separator className="mb-3" />
                            <div className="flex items-center gap-2 mb-2">
                              <History className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-xs font-medium">Payment History ({payments.length})</span>
                            </div>
                            <div className="space-y-1.5">
                              {payments.map(pp => (
                                <div key={pp.id} className="flex items-center justify-between text-xs bg-muted/30 rounded-md px-3 py-2">
                                  <div className="flex items-center gap-2">
                                    <Calendar className="h-3 w-3 text-muted-foreground" />
                                    <span>{pp.paymentDate}</span>
                                    <Badge variant="outline" className="text-[9px] px-1.5">{pp.paymentMode}</Badge>
                                    {pp.notes && <span className="text-muted-foreground">· {pp.notes}</span>}
                                  </div>
                                  <span className="font-medium">{formatCurrency(pp.amountPaid)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* ========== LOAN PAYMENT DIALOG ========== */}
      <Dialog open={!!payLoanOpen} onOpenChange={open => !open && setPayLoanOpen(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading">Record Loan Payment</DialogTitle>
          </DialogHeader>
          {payLoanOpen && (
            <div className="space-y-4">
              <div className="bg-muted/40 rounded-lg p-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Loan</span>
                  <span className="font-medium">{payLoanOpen.id}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Loan Amount</span>
                  <span>{formatCurrency(payLoanOpen.loanAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Paid So Far</span>
                  <span className="text-success">{formatCurrency(payLoanOpen.totalPaid)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm font-medium">
                  <span>Outstanding</span>
                  <span className="text-destructive">{formatCurrency(payLoanOpen.loanAmount - payLoanOpen.totalPaid)}</span>
                </div>
              </div>
              <div>
                <Label>Amount (₹)</Label>
                <Input type="number" placeholder="Enter amount" value={payAmount} onChange={e => setPayAmount(e.target.value)} className="text-lg" autoFocus />
              </div>
              <div>
                <Label>Payment Mode</Label>
                <Select value={payMode} onValueChange={setPayMode}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handleLoanPayment}>
                Record Payment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ========== PURCHASE PAYMENT DIALOG ========== */}
      <Dialog open={!!payPurchaseOpen} onOpenChange={open => !open && setPayPurchaseOpen(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading">Record Purchase Payment</DialogTitle>
          </DialogHeader>
          {payPurchaseOpen && (
            <div className="space-y-4">
              <div className="bg-muted/40 rounded-lg p-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Purchase</span>
                  <span className="font-medium">{payPurchaseOpen.id} — {payPurchaseOpen.itemType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total</span>
                  <span>{formatCurrency(payPurchaseOpen.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Paid</span>
                  <span className="text-success">{formatCurrency(payPurchaseOpen.paidAmount)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm font-medium">
                  <span>Due</span>
                  <span className="text-destructive">{formatCurrency(payPurchaseOpen.totalAmount - payPurchaseOpen.paidAmount)}</span>
                </div>
              </div>
              <div>
                <Label>Amount (₹)</Label>
                <Input type="number" placeholder="Enter amount" value={payAmount} onChange={e => setPayAmount(e.target.value)} className="text-lg" autoFocus />
              </div>
              <div>
                <Label>Payment Mode</Label>
                <Select value={payMode} onValueChange={setPayMode}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={handlePurchasePayment}>
                Record Payment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ========== NEW LOAN DIALOG ========== */}
      <Dialog open={newLoanOpen} onOpenChange={setNewLoanOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="font-heading">New Loan for {selectedCustomer?.fullName}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="bg-muted/40 rounded-lg p-3 text-xs">
              <p className="font-medium mb-1">Today's Rates</p>
              <div className="flex gap-4">
                <span>22K: {formatCurrency(todayRate.rate22kPerGram)}/g</span>
                <span>24K: {formatCurrency(todayRate.rate24kPerGram)}/g</span>
                <span>18K: {formatCurrency(todayRate.rate18kPerGram)}/g</span>
                <span>Silver: {formatCurrency(todayRate.silverRatePerGram)}/g</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Metal Type</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="gold">Gold</SelectItem><SelectItem value="silver">Silver</SelectItem></SelectContent></Select></div>
              <div><Label>Purity</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="24K">24K</SelectItem><SelectItem value="22K">22K</SelectItem><SelectItem value="18K">18K</SelectItem><SelectItem value="925">925 Silver</SelectItem></SelectContent></Select></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Collateral Weight (g)</Label><Input type="number" placeholder="0" /></div>
              <div><Label>Collateral Value (₹)</Label><Input type="number" placeholder="Auto-calculated" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Loan Amount (₹)</Label><Input type="number" placeholder="0" /></div>
              <div><Label>Interest Rate (%)</Label><Input type="number" placeholder="12" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Tenure (months)</Label><Input type="number" placeholder="6" /></div>
              <div><Label>Interest Type</Label><Select><SelectTrigger><SelectValue placeholder="Monthly" /></SelectTrigger><SelectContent><SelectItem value="monthly">Monthly</SelectItem><SelectItem value="quarterly">Quarterly</SelectItem></SelectContent></Select></div>
            </div>
            <div><Label>Notes</Label><Input placeholder="Item description, any special notes..." /></div>
            <Button className="w-full" onClick={handleNewLoan}>Create Loan</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ========== NEW PURCHASE DIALOG ========== */}
      <Dialog open={newPurchaseOpen} onOpenChange={setNewPurchaseOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="font-heading">New Purchase by {selectedCustomer?.fullName}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="bg-muted/40 rounded-lg p-3 text-xs">
              <p className="font-medium mb-1">Today's Rates</p>
              <div className="flex gap-4">
                <span>22K: {formatCurrency(todayRate.rate22kPerGram)}/g</span>
                <span>24K: {formatCurrency(todayRate.rate24kPerGram)}/g</span>
                <span>18K: {formatCurrency(todayRate.rate18kPerGram)}/g</span>
                <span>Silver: {formatCurrency(todayRate.silverRatePerGram)}/g</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Item Type</Label><Input placeholder="Chain, Bangles, Ring..." /></div>
              <div><Label>Metal</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="gold">Gold</SelectItem><SelectItem value="silver">Silver</SelectItem></SelectContent></Select></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Purity</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="24K">24K</SelectItem><SelectItem value="22K">22K</SelectItem><SelectItem value="18K">18K</SelectItem><SelectItem value="925">925</SelectItem></SelectContent></Select></div>
              <div><Label>Weight (g)</Label><Input type="number" placeholder="0" /></div>
              <div><Label>Making (₹)</Label><Input type="number" placeholder="0" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Total Amount (₹)</Label><Input type="number" placeholder="Auto-calculated" /></div>
              <div><Label>Payment Mode</Label><Select><SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="cash">Cash</SelectItem><SelectItem value="UPI">UPI</SelectItem><SelectItem value="part">Part Payment</SelectItem></SelectContent></Select></div>
            </div>
            <div><Label>Notes</Label><Input placeholder="Optional notes..." /></div>
            <Button className="w-full" onClick={handleNewPurchase}>Record Purchase</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
