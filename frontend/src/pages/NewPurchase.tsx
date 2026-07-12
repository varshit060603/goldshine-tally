import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ArrowLeft, ShoppingBag, IndianRupee } from "lucide-react";
import { api, formatCurrency, formatDate, toUiCustomer, toUiGoldRate, type CustomerOut, type GoldRateOut } from "@/lib/api";

const PURITY_OPTS: Record<"gold" | "silver", { key: string; label: string }[]> = {
  gold: [
    { key: "24k", label: "24K" },
    { key: "22k", label: "22K" },
    { key: "18k", label: "18K" },
  ],
  silver: [{ key: "925", label: "925 Silver" }],
};

const ITEM_TYPES = [
  "Chain", "Necklace", "Bangles", "Ring", "Earrings", "Pendant",
  "Bracelet", "Anklet", "Nose Pin", "Coin", "Bar", "Silver Bowl", "Silver Plate", "Custom",
];

export default function NewPurchase() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchParams] = useSearchParams();
  const customerParam = searchParams.get("customer") || "";

  const [selectedItemType, setSelectedItemType] = useState("");
  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [purity, setPurity] = useState("22k");
  const [weight, setWeight] = useState("");
  const [ratePerGramInput, setRatePerGramInput] = useState("");
  const [makingCharges, setMakingCharges] = useState("");
  const [paymentMode, setPaymentMode] = useState<"cash" | "upi" | "bank_transfer" | "card">("cash");
  const [paidAmount, setPaidAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState(customerParam);
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0]);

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
  const metalCost = Math.round(w * ratePerGram);
  const making = parseFloat(makingCharges) || 0;
  const totalAmount = metalCost + making;
  const paid = parseFloat(paidAmount) || 0;
  const due = totalAmount - paid;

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
    mutationFn: (payload: any) => api.createPurchase(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["purchases"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Purchase recorded successfully!");
      navigate(customerParam ? "/customers" : "/transactions");
    },
    onError: (e: any) => toast.error(e?.message || "Failed to create purchase"),
  });

  const handleCreate = () => {
    if (!selectedCustomerId) {
      toast.error("Select a customer");
      return;
    }
    if (!selectedItemType) {
      toast.error("Select an item type");
      return;
    }
    if (w <= 0) {
      toast.error("Enter weight");
      return;
    }
    createMutation.mutate({
      customer_id: selectedCustomerId,
      item_type: selectedItemType,
      metal,
      purity,
      weight_grams: w,
      rate_per_gram: ratePerGram || undefined,
      making_charges: making,
      payment_mode: paymentMode,
      paid_amount: paid,
      purchase_date: purchaseDate,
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
          <h1 className="text-2xl font-heading">New Purchase</h1>
          <p className="text-sm text-muted-foreground">Record a new jewellery purchase</p>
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

          {/* Item Type */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" /> Select Item Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {ITEM_TYPES.map((it) => (
                  <button
                    key={it}
                    className={`p-3 rounded-lg border-2 transition-all text-xs hover:border-primary/50 ${
                      selectedItemType === it ? "border-primary bg-primary/10 font-medium" : "border-border hover:bg-muted/40"
                    }`}
                    onClick={() => setSelectedItemType(it)}
                  >
                    {it}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Metal & Weight */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Metal & Weight</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {todayRate && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-xs">
                  <p className="uppercase tracking-wider text-muted-foreground text-[10px] mb-1">
                    Today's Rates — {formatDate(todayRate.rateDate)}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    <div>24K: <span className="font-medium">₹{todayRate.rate24kPerGram}</span></div>
                    <div>22K: <span className="font-medium">₹{todayRate.rate22kPerGram}</span></div>
                    <div>18K: <span className="font-medium">₹{todayRate.rate18kPerGram}</span></div>
                    <div>Silver: <span className="font-medium">₹{todayRate.silverRatePerGram}</span></div>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Metal</Label>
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
                  <Label>Weight (g)</Label>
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
                  <Label>Making Charges (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={makingCharges}
                    onChange={(e) => setMakingCharges(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Payment Mode</Label>
                  <Select value={paymentMode} onValueChange={(v) => setPaymentMode(v as any)}>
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
                <div>
                  <Label>Amount Paid Now (₹)</Label>
                  <Input
                    type="number"
                    placeholder={String(totalAmount)}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Purchase Date</Label>
                  <Input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Notes</Label>
                <Input placeholder="Optional notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          <Button className="w-full h-12 text-base" onClick={handleCreate} disabled={createMutation.isPending}>
            <IndianRupee className="h-4 w-4 mr-2" /> {createMutation.isPending ? "Saving…" : "Record Purchase"}
          </Button>
        </div>

        {/* Summary */}
        <div>
          <Card className="border-primary/30 sticky top-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" /> Purchase Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Item</p>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Type</span>
                  <span className="font-medium">{selectedItemType || "—"}</span>
                </div>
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
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Price Breakdown</p>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Metal Cost</span>
                  <span>{formatCurrency(metalCost)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Making Charges</span>
                  <span>{formatCurrency(making)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Total Amount</span>
                  <span className="font-heading text-lg">{formatCurrency(totalAmount)}</span>
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Payment</p>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Paid Now</span>
                  <span className="text-success font-medium">{formatCurrency(paid)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Balance Due</span>
                  <span className={`font-medium ${due > 0 ? "text-destructive" : "text-success"}`}>
                    {due > 0 ? formatCurrency(due) : "Fully Paid"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
