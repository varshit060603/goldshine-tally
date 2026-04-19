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
import { ArrowLeft, ShoppingBag, IndianRupee, Plus, Pencil } from "lucide-react";
import { customers, todayRate, formatCurrency, getCustomer } from "@/data/dummy";

interface RateRow { key: string; label: string; rate: number; metal: "gold" | "silver"; }

const ITEM_TYPES = [
  { name: "Chain", icon: "⛓️" },
  { name: "Necklace", icon: "📿" },
  { name: "Bangles", icon: "💫" },
  { name: "Ring", icon: "💍" },
  { name: "Earrings", icon: "✨" },
  { name: "Pendant", icon: "🔷" },
  { name: "Bracelet", icon: "⌚" },
  { name: "Anklet", icon: "🦶" },
  { name: "Nose Pin", icon: "💎" },
  { name: "Coin", icon: "🪙" },
  { name: "Bar", icon: "🏅" },
  { name: "Silver Bowl", icon: "🥣" },
  { name: "Silver Plate", icon: "🍽️" },
  { name: "Custom", icon: "🔧" },
];

export default function NewPurchase() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get("customer");

  const [selectedItemType, setSelectedItemType] = useState("");
  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [purity, setPurity] = useState("22K");
  const [weight, setWeight] = useState("");
  const [makingCharges, setMakingCharges] = useState("");
  const [paymentMode, setPaymentMode] = useState("cash");
  const [paidAmount, setPaidAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState(customerId || "");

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

  const metalCost = Math.round((parseFloat(weight) || 0) * ratePerGram);
  const making = parseFloat(makingCharges) || 0;
  const totalAmount = metalCost + making;
  const paid = parseFloat(paidAmount) || 0;
  const due = totalAmount - paid;

  const filteredCustomers = customerSearch.length >= 2
    ? customers.filter(c =>
        c.phone.includes(customerSearch) ||
        c.fullName.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.aadhaarNumber.replace(/-/g, "").includes(customerSearch.replace(/-/g, ""))
      )
    : [];

  const handleCreate = () => {
    if (!selectedCustomerId) { toast.error("Select a customer"); return; }
    if (!selectedItemType) { toast.error("Select an item type"); return; }
    if (!weight || parseFloat(weight) <= 0) { toast.error("Enter weight"); return; }
    toast.success("Purchase recorded successfully!");
    navigate(customerId ? `/customers` : "/transactions");
  };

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

          {/* Item Type Selection */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" /> Select Item Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {ITEM_TYPES.map(item => (
                  <button
                    key={item.name}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all text-sm hover:border-primary/50 ${
                      selectedItemType === item.name
                        ? "border-primary bg-primary/10 font-medium"
                        : "border-border hover:bg-muted/40"
                    }`}
                    onClick={() => setSelectedItemType(item.name)}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-xs">{item.name}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Metal & Weight */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base font-heading">Metal & Weight</CardTitle></CardHeader>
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
                <div><Label>Metal</Label>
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
                <div><Label>Making Charges (₹)</Label><Input type="number" placeholder="0" value={makingCharges} onChange={e => setMakingCharges(e.target.value)} /></div>
              </div>
            </CardContent>
          </Card>

          {/* Payment */}
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base font-heading">Payment</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Payment Mode</Label>
                  <Select value={paymentMode} onValueChange={setPaymentMode}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="UPI">UPI</SelectItem>
                      <SelectItem value="bank">Bank Transfer</SelectItem>
                      <SelectItem value="part">Part Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Amount Paid Now (₹)</Label><Input type="number" placeholder={String(totalAmount)} value={paidAmount} onChange={e => setPaidAmount(e.target.value)} /></div>
              </div>
              <div><Label>Notes</Label><Input placeholder="Optional notes..." value={notes} onChange={e => setNotes(e.target.value)} /></div>
            </CardContent>
          </Card>

          <Button className="w-full h-12 text-base" onClick={handleCreate}>
            <IndianRupee className="h-4 w-4 mr-2" /> Record Purchase
          </Button>
        </div>

        {/* Right: Summary */}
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
                  <span className="font-medium capitalize">{metal} {purity}</span>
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
