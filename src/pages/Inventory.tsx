import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { loans, getCustomer, formatCurrency } from "@/data/dummy";
import { Scale } from "lucide-react";

export default function Inventory() {
  const [metalFilter, setMetalFilter] = useState<"all" | "gold" | "silver">("all");

  const activeLoans = loans.filter(l => l.status !== "closed");
  const filtered = metalFilter === "all" ? activeLoans : activeLoans.filter(l => l.collateralMetal === metalFilter);

  const totalGoldG = filtered.filter(l => l.collateralMetal === "gold").reduce((s, l) => s + l.collateralWeightGrams, 0);
  const totalSilverG = filtered.filter(l => l.collateralMetal === "silver").reduce((s, l) => s + l.collateralWeightGrams, 0);
  const totalValue = filtered.reduce((s, l) => s + l.collateralValue, 0);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading">Inventory</h1>
          <p className="text-sm text-muted-foreground">Collateral holdings from active loans</p>
        </div>
        <Select value={metalFilter} onValueChange={v => setMetalFilter(v as any)}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Metals</SelectItem>
            <SelectItem value="gold">Gold Only</SelectItem>
            <SelectItem value="silver">Silver Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5 text-center">
            <Scale className="h-5 w-5 mx-auto mb-1 text-primary" />
            <p className="text-xs text-muted-foreground">Gold</p>
            <p className="text-2xl font-heading">{totalGoldG}g</p>
            <p className="text-xs text-muted-foreground">{(totalGoldG / 1000).toFixed(2)} kg</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <Scale className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Silver</p>
            <p className="text-2xl font-heading">{totalSilverG}g</p>
            <p className="text-xs text-muted-foreground">{(totalSilverG / 1000).toFixed(2)} kg</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 text-center">
            <p className="text-xs text-muted-foreground">Total Value</p>
            <p className="text-2xl font-heading">{formatCurrency(totalValue)}</p>
            <p className="text-xs text-muted-foreground">At pledge rates</p>
          </CardContent>
        </Card>
      </div>

      {/* Items */}
      <Card>
        <CardHeader><CardTitle className="text-base font-heading">Collateral Items ({filtered.length})</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filtered.map(l => (
              <div key={l.id} className="flex items-center justify-between border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center text-xs font-bold ${l.collateralMetal === "gold" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {l.collateralPurity}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{getCustomer(l.customerId)?.fullName}</p>
                    <p className="text-xs text-muted-foreground">{l.id} · {l.notes}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{l.collateralWeightGrams}g {l.collateralMetal}</p>
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-xs text-muted-foreground">{formatCurrency(l.collateralValue)}</span>
                    <Badge variant={l.status === "overdue" ? "destructive" : "outline"} className="text-[10px]">{l.status}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
