import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ArrowLeft, Calculator, IndianRupee, Scale, Calendar, Percent } from "lucide-react";
import { api, formatCurrency, formatDate, toUiCustomer, toUiGoldRate, type CustomerOut, type GoldRateOut } from "@/lib/api";

const PURITY_OPTS: Record<"gold" | "silver", { key: string; label: string }[]> = {
  gold: [
    { key: "24k", label: "24K" },
    { key: "22k", label: "22K" },
    { key: "18k", label: "18K" },
  ],
  silver: [{ key: "925", label: "925 Silver" }],
};

export default function NewLoan() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchParams] = useSearchParams();
  const customerParam = searchParams.get("customer") || "";

  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [purity, setPurity] = useState("22k");
  const [weight, setWeight] = useState("");
  const [ratePerGramInput, setRatePerGramInput] = useState("");
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("2");
  const [tenure, setTenure] = useState("6");
  const [interestType, setInterestType] = useState<"flat" | "reducing">("flat");
  const [notes, setNotes] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState(customerParam);
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);

  const { data: customersRaw = [] } = useQuery({
    queryKey: ["customers"],
    queryFn: () => api.listCustomers(),
  });
  const { data: latestRateRaw } = useQuery({
    queryKey: ["gold-rate-latest"],
    queryFn: () => api.latestRate(),
    retry: false,
  });

  const customers = (customersRaw as CustomerOut[]).map(toUiCustomer);
  const todayRate = latestRateRaw ? toUiGoldRate(latestRateRaw as GoldRateOut) : null;

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || null;

  // Auto-fill rate per gram when metal/purity changes
  useEffect(() => {
    if (!todayRate) return;
    let r = 0;
    if (metal === "silver") r = todayRate.silverRatePerGram;
    else if (purity === "24k") r = todayRate.rate24kPerGram;
    else if (purity === "22k") r = todayRate.rate22kPerGram;
    else if (purity === "18k") r = todayRate.rate18kPerGram;
    setRatePerGramInput(String(r));
  }, [metal, purity, todayRate]);

  const ratePerGram = parseFloat(ratePerGramInput) || 0;
  const w = parseFloat(weight) || 0;
  const collateralValue = Math.round(w * ratePerGram);
  const loan = parseFloat(loanAmount) || 0;
  const rate = parseFloat(interestRate) || 0;
  const months = parseInt(tenure) || 0;
  const ltv = collateralValue > 0 ? Math.round((loan / collateralValue) * 100) : 0;
  const monthlyInterest = Math.round((loan * rate) / 100);
  const totalInterest = monthlyInterest * months;
  const totalRepayable = loan + totalInterest;
  const emi = months > 0 ? Math.round(totalRepayable / months) : 0;

  const filteredCustomers =
    customerSearch.length >= 2
      ? customers.filter(
          (c) =>
            c.phone.includes(customerSearch) ||
            c.fullName.toLowerCase().includes(customerSearch.toLowerCase()) ||
            c.aadhaarNumber.replace(/-/g, "").includes(customerSearch.replace(/-/g, ""))
        )
      : [];

  const createMutation = useMutation({
    mutationFn: (payload: any) => api.createLoan(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["loans"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Loan created successfully!");
      navigate(customerParam ? "/customers" : "/transactions");
    },
    onError: (e: any) => toast.error(e?.message || "Failed to create loan"),
  });

  const handleCreate = () => {
    if (!selectedCustomerId) {
      toast.error("Select a customer");
      return;
    }
    if (w <= 0) {
      toast.error("Enter collateral weight");
      return;
    }
    if (loan <= 0) {
      toast.error("Enter loan amount");
      return;
    }
    if (months <= 0) {
      toast.error("Enter tenure");
      return;
    }
    createMutation.mutate({
      customer_id: selectedCustomerId,
      metal,
      purity,
      weight_grams: w,
      rate_per_gram: ratePerGram || undefined,
      loan_amount: loan,
      interest_rate: rate,
      interest_type: interestType,
      tenure_months: months,
      start_date: startDate,
      notes: notes || undefined,
    });
  };

  const availablePurities = PURITY_OPTS[metal];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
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
        <div className="lg:col-span-2 space-y-5">
          {/* Customer */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedCustomer ? (
                <div className="flex items-center justify-between bg-muted/40 rounded-lg p-3">
                  <div>
                    <p className="font-medium">{selectedCustomer.fullName}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedCustomer.phone} · {selectedCustomer.aadhaarNumber}
                    </p>
                  </div>
                  {!customerParam && (
                    <Button variant="outline" size="sm" onClick={() => setSelectedCustomerId("")}>
                      Change
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <Input
                    placeholder="Search by phone, name, or Aadhaar..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                  />
                  {filteredCustomers.length > 0 && (
                    <div className="border rounded-lg max-h-40 overflow-auto">
                      {filteredCustomers.map((c) => (
                        <button
                          key={c.id}
                          className="w-full text-left px-3 py-2 hover:bg-muted/40 text-sm border-b last:border-0"
                          onClick={() => {
                            setSelectedCustomerId(c.id);
                            setCustomerSearch("");
                          }}
                        >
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
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <Scale className="h-4 w-4" /> Collateral Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {todayRate && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">
                    Today's Rates — {formatDate(todayRate.rateDate)}
                  </p>
                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div>24K: <span className="font-medium">₹{todayRate.rate24kPerGram}/g</span></div>
                    <div>22K: <span className="font-medium">₹{todayRate.rate22kPerGram}/g</span></div>
                    <div>18K: <span className="font-medium">₹{todayRate.rate18kPerGram}/g</span></div>
                    <div>Silver: <span className="font-medium">₹{todayRate.silverRatePerGram}/g</span></div>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Metal Type</Label>
                  <Select
                    value={metal}
                    onValueChange={(v) => {
                      setMetal(v as any);
                      setPurity(PURITY_OPTS[v as "gold" | "silver"][0].key);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gold">Gold</SelectItem>
                      <SelectItem value="silver">Silver</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Purity</Label>
                  <Select value={purity} onValueChange={setPurity}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availablePurities.map((p) => (
                        <SelectItem key={p.key} value={p.key}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Weight (grams)</Label>
                  <Input type="number" placeholder="0" value={weight} onChange={(e) => setWeight(e.target.value)} />
                </div>
                <div>
                  <Label>Rate/gram (₹)</Label>
                  <Input
                    type="number"
                    value={ratePerGramInput}
                    onChange={(e) => setRatePerGramInput(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Collateral Value</Label>
                  <Input value={formatCurrency(collateralValue)} disabled className="font-medium" />
                </div>
              </div>
              <div>
                <Label>Item Description / Notes</Label>
                <Input placeholder="Gold chain, bangles, coin..." value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {/* Loan Terms */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <Percent className="h-4 w-4" /> Loan Terms
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Loan Amount (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    className="text-lg"
                  />
                </div>
                <div>
                  <Label>Interest Rate (% per month)</Label>
                  <Input
                    type="number"
                    placeholder="2"
                    value={interestRate}
                    onChange={(e) => setInterestRate(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Tenure (months)</Label>
                  <Input type="number" placeholder="6" value={tenure} onChange={(e) => setTenure(e.target.value)} />
                </div>
                <div>
                  <Label>Interest Type</Label>
                  <Select value={interestType} onValueChange={(v) => setInterestType(v as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="flat">Flat</SelectItem>
                      <SelectItem value="reducing">Reducing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Start Date</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Button className="w-full h-12 text-base" onClick={handleCreate} disabled={createMutation.isPending}>
            <IndianRupee className="h-4 w-4 mr-2" /> {createMutation.isPending ? "Creating…" : "Create Loan"}
          </Button>
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <Card className="border-primary/30 sticky top-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <Calculator className="h-4 w-4" /> Loan Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Collateral</p>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Metal</span>
                  <span className="font-medium capitalize">
                    {metal} {purity.toUpperCase()}
                  </span>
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
                  <span className="text-muted-foreground">Interest</span>
                  <span className="font-medium">
                    {interestRate}% / month ({interestType})
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tenure</span>
                  <span className="font-medium">{tenure} months</span>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Repayment</p>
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
              {months > 0 && (
                <>
                  <Separator />
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      Due:{" "}
                      {formatDate(
                        new Date(new Date(startDate).setMonth(new Date(startDate).getMonth() + months))
                          .toISOString()
                          .split("T")[0]
                      )}
                    </span>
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
    </div>
  );
}
