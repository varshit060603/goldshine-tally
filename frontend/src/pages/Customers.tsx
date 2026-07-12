import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Search, Plus, Phone, CreditCard, ArrowRight, User, ArrowLeft,
  AlertTriangle, IndianRupee, Scale, Trash2,
} from "lucide-react";
import {
  api, formatCurrency, formatDate, toUiCustomer, toUiLoan, toUiPurchase,
  type CustomerOut, type UiCustomer, type UiLoan, type UiPurchase,
} from "@/lib/api";

export default function Customers() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<UiCustomer | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [payLoanOpen, setPayLoanOpen] = useState<UiLoan | null>(null);
  const [payPurchaseOpen, setPayPurchaseOpen] = useState<UiPurchase | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMode, setPayMode] = useState<"cash" | "upi" | "bank_transfer" | "card">("cash");

  // Add customer form
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAadhaar, setNewAadhaar] = useState("");
  const [newAddress, setNewAddress] = useState("");

  const { data: customersRaw = [], isLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: () => api.listCustomers(),
  });
  const customers = (customersRaw as CustomerOut[]).map(toUiCustomer);

  // Customer transactions (loans + purchases for selected)
  const { data: cxTxRaw } = useQuery({
    queryKey: ["customer-tx", selectedCustomer?.id],
    queryFn: () => api.customerTransactions(selectedCustomer!.id),
    enabled: !!selectedCustomer,
  });

  const cxLoans: UiLoan[] = (cxTxRaw?.loans || []).map(toUiLoan);
  const cxPurchases: UiPurchase[] = (cxTxRaw?.purchases || []).map(toUiPurchase);

  const filtered =
    search.length >= 2
      ? customers.filter((c) => {
          const q = search.toLowerCase();
          const qDigits = search.replace(/\D/g, "");
          return (
            (c.phone || "").includes(search) ||
            (qDigits && (c.aadhaarNumber || "").replace(/\D/g, "").includes(qDigits)) ||
            (c.fullName || "").toLowerCase().includes(q)
          );
        })
      : customers;

  const addMutation = useMutation({
    mutationFn: (payload: any) => api.createCustomer(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Customer added");
      setAddOpen(false);
      setNewName("");
      setNewPhone("");
      setNewAadhaar("");
      setNewAddress("");
    },
    onError: (e: any) => toast.error(e?.message || "Failed to add"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteCustomer(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Customer deleted");
      setSelectedCustomer(null);
    },
    onError: (e: any) => toast.error(e?.message || "Failed to delete"),
  });

  const loanPayMutation = useMutation({
    mutationFn: ({ loanId, payload }: { loanId: string; payload: any }) =>
      api.addLoanPayment(loanId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer-tx", selectedCustomer?.id] });
      qc.invalidateQueries({ queryKey: ["loans"] });
      toast.success("Payment recorded");
      setPayLoanOpen(null);
      setPayAmount("");
      setPayMode("cash");
    },
    onError: (e: any) => toast.error(e?.message || "Failed to record payment"),
  });

  const purchasePayMutation = useMutation({
    mutationFn: ({ purchaseId, payload }: { purchaseId: string; payload: any }) =>
      api.addPurchasePayment(purchaseId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["customer-tx", selectedCustomer?.id] });
      qc.invalidateQueries({ queryKey: ["purchases"] });
      toast.success("Payment recorded");
      setPayPurchaseOpen(null);
      setPayAmount("");
      setPayMode("cash");
    },
    onError: (e: any) => toast.error(e?.message || "Failed to record payment"),
  });

  const handleAddCustomer = () => {
    if (!newName || !newPhone) {
      toast.error("Name and phone are required");
      return;
    }
    const dupPhone = customers.find((c) => c.phone === newPhone);
    if (dupPhone) {
      toast.error(`Duplicate phone (${dupPhone.fullName})`);
      return;
    }
    addMutation.mutate({
      full_name: newName,
      phone: newPhone,
      aadhar_number: newAadhaar || undefined,
      address: newAddress || undefined,
    });
  };

  const activeLoans = cxLoans.filter((l) => l.status !== "closed");
  const closedLoans = cxLoans.filter((l) => l.status === "closed");
  const loansDue = activeLoans.reduce((s, l) => s + (l.loanAmount - l.totalPaid), 0);
  const purchasesDue = cxPurchases.reduce((s, p) => s + (p.totalAmount - p.paidAmount), 0);
  const totalDue = loansDue + purchasesDue;
  const totalPaidAllTime =
    cxLoans.reduce((s, l) => s + l.totalPaid, 0) + cxPurchases.reduce((s, p) => s + p.paidAmount, 0);

  const submitLoanPayment = () => {
    const amt = parseFloat(payAmount);
    if (!amt || amt <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (!payLoanOpen) return;
    loanPayMutation.mutate({
      loanId: payLoanOpen.id,
      payload: {
        amount: amt,
        payment_mode: payMode,
        payment_date: new Date().toISOString().split("T")[0],
      },
    });
  };

  const submitPurchasePayment = () => {
    const amt = parseFloat(payAmount);
    if (!amt || amt <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (!payPurchaseOpen) return;
    purchasePayMutation.mutate({
      purchaseId: payPurchaseOpen.id,
      payload: {
        amount: amt,
        payment_mode: payMode,
        payment_date: new Date().toISOString().split("T")[0],
      },
    });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {selectedCustomer && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedCustomer(null)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div>
            <h1 className="text-2xl font-heading">
              {selectedCustomer ? selectedCustomer.fullName : "Customers"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {selectedCustomer
                ? `${selectedCustomer.phone}${selectedCustomer.aadhaarNumber ? ` · ${selectedCustomer.aadhaarNumber}` : ""}`
                : "Search by phone, Aadhaar, or name"}
            </p>
          </div>
        </div>
        {!selectedCustomer && (
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-1" /> Add Customer
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="font-heading">New Customer</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Full Name *</Label>
                  <Input value={newName} onChange={(e) => setNewName(e.target.value)} />
                </div>
                <div>
                  <Label>Phone *</Label>
                  <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
                </div>
                <div>
                  <Label>Aadhaar</Label>
                  <Input value={newAadhaar} onChange={(e) => setNewAadhaar(e.target.value)} />
                </div>
                <div>
                  <Label>Address</Label>
                  <Input value={newAddress} onChange={(e) => setNewAddress(e.target.value)} />
                </div>
                <Button className="w-full" onClick={handleAddCustomer} disabled={addMutation.isPending}>
                  {addMutation.isPending ? "Saving…" : "Save Customer"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {!selectedCustomer && (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Enter phone number, Aadhaar, or name..."
              className="pl-10 text-base h-12"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <p className="p-6 text-center text-sm text-muted-foreground">Loading…</p>
              ) : filtered.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <p>No customers found</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={() => setAddOpen(true)}>
                    <Plus className="h-3 w-3 mr-1" /> Add New Customer
                  </Button>
                </div>
              ) : (
                filtered.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between p-4 border-b last:border-0 cursor-pointer hover:bg-muted/40 transition-colors"
                    onClick={() => setSelectedCustomer(c)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{c.fullName}</p>
                        <div className="flex gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {c.phone}
                          </span>
                          {c.aadhaarNumber && (
                            <span className="flex items-center gap-1">
                              <CreditCard className="h-3 w-3" />
                              {c.aadhaarNumber}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </>
      )}

      {selectedCustomer && (
        <div className="space-y-4">
          <Card className="border-primary/20">
            <CardContent className="p-5">
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4">
                  {selectedCustomer.photoUrl ? (
                    <img
                      src={selectedCustomer.photoUrl}
                      alt={selectedCustomer.fullName}
                      className="h-14 w-14 rounded-full object-cover border shrink-0"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <User className="h-7 w-7 text-primary" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-xl font-heading">{selectedCustomer.fullName || "—"}</h2>
                    <p className="text-xs text-muted-foreground">
                      Customer since {formatDate(selectedCustomer.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => navigate(`/new-loan?customer=${selectedCustomer.id}`)}>
                    <Plus className="h-3 w-3 mr-1" /> New Loan
                  </Button>
                  <Button size="sm" onClick={() => navigate(`/new-purchase?customer=${selectedCustomer.id}`)}>
                    <Plus className="h-3 w-3 mr-1" /> New Purchase
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      if (confirm(`Delete ${selectedCustomer.fullName}?`)) {
                        deleteMutation.mutate(selectedCustomer.id);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>

              {/* Full customer details grid */}
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium flex items-center gap-1">
                    <Phone className="h-3 w-3" /> {selectedCustomer.phone || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Aadhaar</p>
                  <p className="text-sm font-medium flex items-center gap-1">
                    <CreditCard className="h-3 w-3" /> {selectedCustomer.aadhaarNumber || "—"}
                  </p>
                </div>
                {selectedCustomer.idProofType && (
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">ID Proof Type</p>
                    <p className="text-sm font-medium capitalize">{selectedCustomer.idProofType}</p>
                  </div>
                )}
                {selectedCustomer.idProofNumber && (
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">ID Proof Number</p>
                    <p className="text-sm font-medium">{selectedCustomer.idProofNumber}</p>
                  </div>
                )}
                <div className="col-span-2 md:col-span-4">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Address</p>
                  <p className="text-sm">{selectedCustomer.address || "—"}</p>
                </div>
                {selectedCustomer.idPhotoUrl && (
                  <div className="col-span-2 md:col-span-4">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">ID Photo</p>
                    <a href={selectedCustomer.idPhotoUrl} target="_blank" rel="noreferrer">
                      <img
                        src={selectedCustomer.idPhotoUrl}
                        alt="ID"
                        className="h-24 rounded border object-cover"
                      />
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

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

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card>
              <CardContent className="p-3 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Active Loans</p>
                <p className="text-xl font-heading">{activeLoans.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Closed Loans</p>
                <p className="text-xl font-heading">{closedLoans.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Purchases</p>
                <p className="text-xl font-heading">{cxPurchases.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-3 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Paid</p>
                <p className="text-lg font-heading">{formatCurrency(totalPaidAllTime)}</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="loans">
            <TabsList className="w-full">
              <TabsTrigger value="loans" className="flex-1">
                Loans ({cxLoans.length})
              </TabsTrigger>
              <TabsTrigger value="purchases" className="flex-1">
                Purchases ({cxPurchases.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="loans" className="space-y-3 mt-3">
              {cxLoans.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    <Scale className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p>No loans yet</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onClick={() => navigate(`/new-loan?customer=${selectedCustomer.id}`)}
                    >
                      <Plus className="h-3 w-3 mr-1" /> Create First Loan
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                cxLoans.map((l) => {
                  const due = l.loanAmount - l.totalPaid;
                  const progress = l.loanAmount > 0 ? Math.round((l.totalPaid / l.loanAmount) * 100) : 0;
                  return (
                    <Card
                      key={l.id}
                      className={
                        l.status === "overdue" ? "border-destructive/30" : l.status === "closed" ? "border-muted opacity-75" : ""
                      }
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium font-heading">{l.id.slice(0, 8)}</span>
                            <Badge
                              variant={l.status === "overdue" ? "destructive" : l.status === "active" ? "outline" : "secondary"}
                            >
                              {l.status}
                            </Badge>
                          </div>
                          {l.status !== "closed" && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setPayLoanOpen(l);
                                setPayAmount("");
                                setPayMode("cash");
                              }}
                            >
                              <IndianRupee className="h-3 w-3 mr-1" /> Pay
                            </Button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                          <div>
                            <p className="text-muted-foreground">Collateral</p>
                            <p className="font-medium capitalize">
                              {l.collateralMetal} {l.collateralPurity.toUpperCase()} · {l.collateralWeightGrams}g
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Loan Amount</p>
                            <p className="font-medium">{formatCurrency(l.loanAmount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Paid</p>
                            <p className="font-medium text-success">{formatCurrency(l.totalPaid)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Outstanding</p>
                            <p className={`font-medium ${due > 0 ? "text-destructive" : "text-success"}`}>
                              {due > 0 ? formatCurrency(due) : "Cleared"}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>Repayment progress</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                        <div className="flex gap-4 text-[11px] text-muted-foreground flex-wrap">
                          <span>{l.interestRatePercent}% {l.interestType}</span>
                          <span>{l.tenureMonths} mo</span>
                          <span>Start: {formatDate(l.startDate)}</span>
                          <span>Due: {formatDate(l.dueDate)}</span>
                          {l.notes && <span>· {l.notes}</span>}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>

            <TabsContent value="purchases" className="space-y-3 mt-3">
              {cxPurchases.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground">
                    <IndianRupee className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p>No purchases yet</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onClick={() => navigate(`/new-purchase?customer=${selectedCustomer.id}`)}
                    >
                      <Plus className="h-3 w-3 mr-1" /> Record First Purchase
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                cxPurchases.map((p) => {
                  const due = p.totalAmount - p.paidAmount;
                  return (
                    <Card key={p.id}>
                      <CardContent className="p-4 space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium font-heading">{p.id.slice(0, 8)}</span>
                            <Badge variant="secondary" className="capitalize">
                              {p.metalType} {p.purity.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" className="text-[10px]">
                              {p.itemType}
                            </Badge>
                          </div>
                          {due > 0 ? (
                            <Button
                              size="sm"
                              onClick={() => {
                                setPayPurchaseOpen(p);
                                setPayAmount("");
                                setPayMode("cash");
                              }}
                            >
                              <IndianRupee className="h-3 w-3 mr-1" /> Pay
                            </Button>
                          ) : (
                            <Badge className="bg-success/10 text-success border-success/20">Fully Paid</Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                          <div>
                            <p className="text-muted-foreground">Weight</p>
                            <p className="font-medium">{p.weightGrams}g</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Rate</p>
                            <p className="font-medium">{formatCurrency(p.ratePerGram)}/g</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Making</p>
                            <p className="font-medium">{formatCurrency(p.makingCharges)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Total</p>
                            <p className="font-medium">{formatCurrency(p.totalAmount)}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Due</p>
                            <p className={`font-medium ${due > 0 ? "text-destructive" : "text-success"}`}>
                              {due > 0 ? formatCurrency(due) : "₹0"}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-3 text-[11px] text-muted-foreground">
                          <span>{formatDate(p.purchaseDate)}</span>
                          <span>{p.paymentMode}</span>
                          {p.notes && <span>· {p.notes}</span>}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Loan payment dialog */}
      <Dialog open={!!payLoanOpen} onOpenChange={(o) => !o && setPayLoanOpen(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading">Record Loan Payment</DialogTitle>
          </DialogHeader>
          {payLoanOpen && (
            <div className="space-y-4">
              <div className="bg-muted/40 rounded-lg p-3 space-y-1">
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
                  <span className="text-destructive">
                    {formatCurrency(payLoanOpen.loanAmount - payLoanOpen.totalPaid)}
                  </span>
                </div>
              </div>
              <div>
                <Label>Amount (₹)</Label>
                <Input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="text-lg"
                  autoFocus
                />
              </div>
              <div>
                <Label>Payment Mode</Label>
                <Select value={payMode} onValueChange={(v) => setPayMode(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={submitLoanPayment} disabled={loanPayMutation.isPending}>
                {loanPayMutation.isPending ? "Saving…" : "Record Payment"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Purchase payment dialog */}
      <Dialog open={!!payPurchaseOpen} onOpenChange={(o) => !o && setPayPurchaseOpen(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading">Record Purchase Payment</DialogTitle>
          </DialogHeader>
          {payPurchaseOpen && (
            <div className="space-y-4">
              <div className="bg-muted/40 rounded-lg p-3 space-y-1">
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
                  <span className="text-destructive">
                    {formatCurrency(payPurchaseOpen.totalAmount - payPurchaseOpen.paidAmount)}
                  </span>
                </div>
              </div>
              <div>
                <Label>Amount (₹)</Label>
                <Input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="text-lg"
                  autoFocus
                />
              </div>
              <div>
                <Label>Payment Mode</Label>
                <Select value={payMode} onValueChange={(v) => setPayMode(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="upi">UPI</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={submitPurchasePayment} disabled={purchasePayMutation.isPending}>
                {purchasePayMutation.isPending ? "Saving…" : "Record Payment"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
