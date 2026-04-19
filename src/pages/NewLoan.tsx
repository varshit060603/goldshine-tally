import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ArrowLeft, Calculator, IndianRupee, Scale, Calendar, Percent, Plus, Pencil } from "lucide-react";
import { customers, todayRate, formatCurrency, getCustomer } from "@/data/dummy";

interface RateRow { key: string; label: string; rate: number; metal: "gold" | "silver"; }

export default function NewLoan() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get("customer");
  const customer = customerId ? getCustomer(customerId) : null;

  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [purity, setPurity] = useState("22K");
  const [weight, setWeight] = useState("");
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("12");
  const [tenure, setTenure] = useState("6");
  const [interestType, setInterestType] = useState("monthly");
  const [notes, setNotes] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState(customerId || "");

  // Editable rate table — seeded from todayRate, fully editable + custom karats
  const [rates, setRates] = useState<RateRow[]>([
    { key: "24K", label: "24K", rate: todayRate.rate24kPerGram, metal: "gold" },
    { key: "22K", label: "22K", rate: todayRate.rate22kPerGram, metal: "gold" },
    { key: "18K", label: "18K", rate: todayRate.rate18kPerGram, metal: "gold" },
    { key: "925", label: "925 Silver", rate: todayRate.silverRatePerGram, metal: "silver" },
  ]);
  const [addOpen, setAddOpen] = useState(false);
  const [newKarat, setNewKarat] = useState("");
  const [newKaratRate, setNewKaratRate] = useState("");
  const [newKaratMetal, setNewKaratMetal] = useState<"gold" | "silver">("gold");

  const selectedCustomer = selectedCustomerId ? getCustomer(selectedCustomerId) : null;

  const ratePerGram = useMemo(() => {
    const found = rates.find(r => r.key === purity && r.metal === metal);
    return found?.rate ?? 0;
  }, [metal, purity, rates]);

  const updateRate = (key: string, value: string) => {
    setRates(rs => rs.map(r => r.key === key ? { ...r, rate: parseFloat(value) || 0 } : r));
  };

  const handleAddKarat = () => {
    const k = newKarat.trim().toUpperCase();
    if (!k) { toast.error("Enter karat label e.g. 16K"); return; }
    if (rates.some(r => r.key === k)) { toast.error("Karat already exists"); return; }
    const r = parseFloat(newKaratRate) || 0;
    if (r <= 0) { toast.error("Enter rate per gram"); return; }
    setRates([...rates, { key: k, label: k, rate: r, metal: newKaratMetal }]);
    setNewKarat(""); setNewKaratRate(""); setAddOpen(false);
    toast.success(`Added ${k}`);
  };

  const availablePurities = rates.filter(r => r.metal === metal);

  const collateralValue = useMemo(() => {
    const w = parseFloat(weight) || 0;
    return Math.round(w * ratePerGram);
  }, [weight, ratePerGram]);

  const loan = parseFloat(loanAmount) || 0;
  const rate = parseFloat(interestRate) || 0;
  const months = parseInt(tenure) || 0;

  const ltv = collateralValue > 0 ? Math.round((loan / collateralValue) * 100) : 0;

  const monthlyInterest = Math.round((loan * rate) / 100 / 12);
  const totalInterest = monthlyInterest * months;
  const totalRepayable = loan + totalInterest;
  const emi = months > 0 ? Math.round(totalRepayable / months) : 0;

  const filteredCustomers = customerSearch.length >= 2
    ? customers.filter(c =>
        c.phone.includes(customerSearch) ||
        c.fullName.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.aadhaarNumber.replace(/-/g, "").includes(customerSearch.replace(/-/g, ""))
      )
    : [];

  const handleCreate = () => {
    if (!selectedCustomerId) { toast.error("Select a customer"); return; }
    if (!weight || parseFloat(weight) <= 0) { toast.error("Enter collateral weight"); return; }
    if (!loanAmount || loan <= 0) { toast.error("Enter loan amount"); return; }
    toast.success("Loan created successfully!");
    navigate(customerId ? `/customers` : "/transactions");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-heading">New Loan</h1>
          <p className="text-sm text-muted-foreground">Create a new collateral-based loan</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Customer */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base font-heading">Customer</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {selectedCustomer ? (
                <div className="flex items-center justify-between bg-muted/40 rounded-lg p-3">
                  <div>
                    <p className="font-medium">{selectedCustomer.fullName}</p>
                    <p className="text-xs text-muted-foreground">{selectedCustomer.phone} · {selectedCustomer.aadhaarNumber}</p>
                  </div>
                  {!customerId && (
                    <Button variant="outline" size="sm" onClick={() => setSelectedCustomerId("")}>Change</Button>
                  )}
                </div>
              ) : (
                <>
                  <Input
                    placeholder="Search by phone, name, or Aadhaar..."
                    value={customerSearch}
                    onChange={e => setCustomerSearch(e.target.value)}
                  />
                  {filteredCustomers.length > 0 && (
                    <div className="border rounded-lg max-h-40 overflow-auto">
                      {filteredCustomers.map(c => (
                        <button key={c.id} className="w-full text-left px-3 py-2 hover:bg-muted/40 text-sm border-b last:border-0"
                          onClick={() => { setSelectedCustomerId(c.id); setCustomerSearch(""); }}>
                          <span className="font-medium">{c.fullName}</span>
                          <span className="text-muted-foreground ml-2 text-xs">{c.phone}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Collateral */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base font-heading flex items-center gap-2"><Scale className="h-4 w-4" /> Collateral Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-muted-foreground uppercase tracking-wider text-[10px]">Today's Rates — {todayRate.rateDate} (editable)</p>
                  <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setAddOpen(true)}>
                    <Plus className="h-3 w-3 mr-1" /> Add karat
                  </Button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {rates.map(r => (
                    <div key={r.key} className="flex items-center gap-1.5">
                      <Label className="text-[11px] text-muted-foreground w-14 shrink-0">{r.label}</Label>
                      <div className="relative flex-1">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">₹</span>
                        <Input
                          type="number"
                          value={r.rate}
                          onChange={e => updateRate(r.key, e.target.value)}
                          className="h-8 pl-5 pr-1 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Metal Type</Label>
                  <Select value={metal} onValueChange={v => { setMetal(v as any); const first = rates.find(r => r.metal === v); if (first) setPurity(first.key); }}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="gold">Gold</SelectItem><SelectItem value="silver">Silver</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>Purity</Label>
                  <Select value={purity} onValueChange={setPurity}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {availablePurities.map(p => (
                        <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div><Label>Weight (grams)</Label><Input type="number" placeholder="0" value={weight} onChange={e => setWeight(e.target.value)} /></div>
                <div><Label>Rate/gram</Label><Input value={formatCurrency(ratePerGram)} disabled /></div>
                <div><Label>Collateral Value</Label><Input value={formatCurrency(collateralValue)} disabled className="font-medium" /></div>
              </div>
              <div><Label>Item Description</Label><Input placeholder="Gold chain, bangles, coin..." value={notes} onChange={e => setNotes(e.target.value)} /></div>
            </CardContent>
          </Card>

          {/* Loan Terms */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base font-heading flex items-center gap-2"><Percent className="h-4 w-4" /> Loan Terms</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Loan Amount (₹)</Label><Input type="number" placeholder="0" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} className="text-lg" /></div>
                <div><Label>Interest Rate (% per annum)</Label><Input type="number" placeholder="12" value={interestRate} onChange={e => setInterestRate(e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Tenure (months)</Label><Input type="number" placeholder="6" value={tenure} onChange={e => setTenure(e.target.value)} /></div>
                <div><Label>Interest Type</Label>
                  <Select value={interestType} onValueChange={setInterestType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="monthly">Monthly</SelectItem><SelectItem value="quarterly">Quarterly</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button className="w-full h-12 text-base" onClick={handleCreate}>
            <IndianRupee className="h-4 w-4 mr-2" /> Create Loan
          </Button>
        </div>

        {/* Right: Live Summary */}
        <div className="space-y-4">
          <Card className="border-primary/30 sticky top-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <Calculator className="h-4 w-4" /> Loan Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Collateral */}
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Collateral</p>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Metal</span>
                  <span className="font-medium capitalize">{metal} {purity}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Weight</span>
                  <span className="font-medium">{weight || "0"}g</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Market Value</span>
                  <span className="font-medium">{formatCurrency(collateralValue)}</span>
                </div>
              </div>

              <Separator />

              {/* Loan */}
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Loan Details</p>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Loan Amount</span>
                  <span className="font-medium">{formatCurrency(loan)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">LTV Ratio</span>
                  <span className={`font-medium ${ltv > 75 ? "text-destructive" : "text-success"}`}>{ltv}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Interest Rate</span>
                  <span className="font-medium">{interestRate}% p.a.</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tenure</span>
                  <span className="font-medium">{tenure} months</span>
                </div>
              </div>

              <Separator />

              {/* EMI Breakdown */}
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Repayment Breakdown</p>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Monthly Interest</span>
                  <span className="font-medium">{formatCurrency(monthlyInterest)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Interest</span>
                  <span className="font-medium">{formatCurrency(totalInterest)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Repayable</span>
                  <span className="font-heading text-lg">{formatCurrency(totalRepayable)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Approx. EMI</span>
                  <span className="font-heading text-lg text-primary">{formatCurrency(emi)}/mo</span>
                </div>
              </div>

              {/* Due Date */}
              {months > 0 && (
                <>
                  <Separator />
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Due: {new Date(new Date().setMonth(new Date().getMonth() + months)).toISOString().split("T")[0]}</span>
                  </div>
                </>
              )}

              {ltv > 75 && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-2.5 text-xs text-destructive">
                  ⚠ LTV ratio is above 75%. Consider reducing the loan amount.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add custom karat dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="font-heading flex items-center gap-2"><Pencil className="h-4 w-4" /> Add Custom Karat</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Metal</Label>
              <Select value={newKaratMetal} onValueChange={v => setNewKaratMetal(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="gold">Gold</SelectItem><SelectItem value="silver">Silver</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>Karat / Purity Label</Label><Input placeholder="e.g. 16K, 14K, 800 Silver" value={newKarat} onChange={e => setNewKarat(e.target.value)} /></div>
            <div><Label>Rate per gram (₹)</Label><Input type="number" placeholder="0" value={newKaratRate} onChange={e => setNewKaratRate(e.target.value)} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button onClick={handleAddKarat}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
