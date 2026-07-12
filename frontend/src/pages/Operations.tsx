import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  TrendingUp, TrendingDown, AlertTriangle, Scale, Activity, BarChart3,
} from "lucide-react";
import {
  api, formatCurrency, formatDate, toUiCustomer, toUiLoan, toUiPurchase, toUiGoldRate,
  type CustomerOut, type GoldRateOut,
} from "@/lib/api";

type Period = "daily" | "monthly" | "yearly";

const todayRateFor = (
  metal: "gold" | "silver",
  purity: string,
  todayRate: { rate24kPerGram: number; rate22kPerGram: number; rate18kPerGram: number; silverRatePerGram: number } | null
) => {
  if (!todayRate) return 0;
  if (metal === "silver") return todayRate.silverRatePerGram;
  const p = purity.toLowerCase();
  if (p.includes("24")) return todayRate.rate24kPerGram;
  if (p.includes("22")) return todayRate.rate22kPerGram;
  if (p.includes("18")) return todayRate.rate18kPerGram;
  return todayRate.rate22kPerGram;
};

export default function Operations() {
  const [period, setPeriod] = useState<Period>("monthly");

  const { data: loansRaw = [] } = useQuery({ queryKey: ["loans"], queryFn: () => api.listLoans() });
  const { data: purchasesRaw = [] } = useQuery({ queryKey: ["purchases"], queryFn: () => api.listPurchases() });
  const { data: customersRaw = [] } = useQuery({ queryKey: ["customers"], queryFn: () => api.listCustomers() });
  const { data: latestRateRaw } = useQuery({
    queryKey: ["gold-rate-latest"],
    queryFn: () => api.latestRate(),
    retry: false,
  });

  const loans = (loansRaw as any[]).map(toUiLoan);
  const purchases = (purchasesRaw as any[]).map(toUiPurchase);
  const customers = (customersRaw as CustomerOut[]).map(toUiCustomer);
  const todayRate = latestRateRaw ? toUiGoldRate(latestRateRaw as GoldRateOut) : null;

  const custMap = new Map<string, string>();
  customers.forEach((c) => custMap.set(c.id, c.fullName));

  const now = new Date();
  const periodStart = useMemo(() => {
    const d = new Date(now);
    if (period === "daily") d.setDate(d.getDate() - 1);
    else if (period === "monthly") d.setMonth(d.getMonth() - 1);
    else d.setFullYear(d.getFullYear() - 1);
    return d.toISOString().split("T")[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  const activeLoans = loans.filter((l) => l.status !== "closed");
  const overdueLoans = loans.filter((l) => l.status === "overdue");

  // Rough interest earned estimate from active loans in period (accrued)
  const makingChargesEarned = purchases
    .filter((p) => (p.purchaseDate || "") >= periodStart)
    .reduce((s, p) => s + (p.makingCharges || 0), 0);

  const inventoryValueGold = loans
    .filter((l) => l.status !== "closed" && l.collateralMetal === "gold")
    .reduce((s, l) => s + l.collateralWeightGrams * todayRateFor("gold", l.collateralPurity, todayRate), 0);
  const inventoryValueSilver = loans
    .filter((l) => l.status !== "closed" && l.collateralMetal === "silver")
    .reduce((s, l) => s + l.collateralWeightGrams * (todayRate?.silverRatePerGram || 0), 0);
  const totalInventoryValue = Math.round(inventoryValueGold + inventoryValueSilver);

  const inventoryCostBasis = activeLoans.reduce((s, l) => s + (l.collateralValue || 0), 0);
  const unrealizedGain = totalInventoryValue - inventoryCostBasis;

  const totalDisbursed = activeLoans.reduce((s, l) => s + l.loanAmount, 0);
  const totalOutstanding = activeLoans.reduce((s, l) => s + (l.loanAmount - l.totalPaid), 0);
  const portfolioLTV =
    activeLoans.length > 0 && totalInventoryValue > 0
      ? Math.round((totalDisbursed / totalInventoryValue) * 100)
      : 0;

  // Loan rows for table
  const loanRows = activeLoans.map((l) => {
    const todayR = todayRateFor(l.collateralMetal, l.collateralPurity, todayRate);
    const pledgeR = l.collateralWeightGrams > 0 ? Math.round((l.collateralValue || 0) / l.collateralWeightGrams) : 0;
    const currentValue = Math.round(l.collateralWeightGrams * todayR);
    const ltv = currentValue > 0 ? Math.round((l.loanAmount / currentValue) * 100) : 0;
    const monthsElapsed = Math.max(
      1,
      Math.round((now.getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24 * 30))
    );
    const accruedInterest = Math.round(((l.loanAmount * l.interestRatePercent) / 100) * monthsElapsed);
    const totalDue = l.loanAmount + accruedInterest - l.totalPaid;
    const safety = ltv < 60 ? "safe" : ltv < 75 ? "moderate" : "risky";
    return { l, todayR, pledgeR, currentValue, ltv, accruedInterest, totalDue, safety };
  });

  // Purchase resale rows
  const purchaseRows = purchases.map((p) => {
    const todayR = todayRateFor(p.metalType, p.purity, todayRate);
    const todaySellValue = Math.round(p.weightGrams * todayR);
    const refiningLoss = Math.round(todaySellValue * 0.03);
    const netSellValue = todaySellValue - refiningLoss;
    const breakEvenRate = p.weightGrams > 0 ? Math.round(p.totalAmount / p.weightGrams) : 0;
    const projectedProfit = netSellValue - p.totalAmount;
    return { p, todayR, todaySellValue, refiningLoss, netSellValue, breakEvenRate, projectedProfit };
  });

  const resaleProfit = purchaseRows.reduce((s, r) => s + Math.max(0, r.projectedProfit), 0);
  const expensesEstimate = period === "daily" ? 1500 : period === "monthly" ? 45000 : 540000;
  const interestAccrued = loanRows.reduce((s, r) => s + r.accruedInterest, 0);
  const netProfit = interestAccrued + makingChargesEarned + resaleProfit - expensesEstimate;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-heading">Operations & P&L</h1>
          <p className="text-sm text-muted-foreground">Single-pane view of business health</p>
        </div>
        <ToggleGroup
          type="single"
          value={period}
          onValueChange={(v) => v && setPeriod(v as Period)}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="daily">Daily</ToggleGroupItem>
          <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
          <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <Card className={netProfit >= 0 ? "border-success/30" : "border-destructive/30"}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Net Profit ({period})</p>
              {netProfit >= 0 ? (
                <TrendingUp className="h-3.5 w-3.5 text-success" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-destructive" />
              )}
            </div>
            <p className={`text-xl font-heading ${netProfit >= 0 ? "text-success" : "text-destructive"}`}>
              {formatCurrency(netProfit)}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">Interest + Making + Resale − Expenses</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Inventory Value</p>
              <Scale className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <p className="text-xl font-heading">{formatCurrency(totalInventoryValue)}</p>
            <p className="text-[10px] text-muted-foreground mt-1">At today's rates</p>
          </CardContent>
        </Card>
        <Card className={unrealizedGain >= 0 ? "border-success/30" : "border-destructive/30"}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Unrealized Gain</p>
              <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <p className={`text-xl font-heading ${unrealizedGain >= 0 ? "text-success" : "text-destructive"}`}>
              {unrealizedGain >= 0 ? "+" : ""}
              {formatCurrency(unrealizedGain)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Active Loans</p>
              <Activity className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <p className="text-xl font-heading">{activeLoans.length}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{formatCurrency(totalOutstanding)} outstanding</p>
          </CardContent>
        </Card>
        <Card className={overdueLoans.length > 0 ? "border-destructive/30 bg-destructive/5" : ""}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Overdue Alerts</p>
              <AlertTriangle className={`h-3.5 w-3.5 ${overdueLoans.length > 0 ? "text-destructive" : "text-muted-foreground"}`} />
            </div>
            <p className={`text-xl font-heading ${overdueLoans.length > 0 ? "text-destructive" : ""}`}>
              {overdueLoans.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="loans">
        <TabsList>
          <TabsTrigger value="loans">Loan Portfolio</TabsTrigger>
          <TabsTrigger value="purchases">Purchase Inventory</TabsTrigger>
          <TabsTrigger value="pnl">Overall P&L</TabsTrigger>
        </TabsList>

        <TabsContent value="loans" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Pledged Items — Loan Book</CardTitle>
              <p className="text-xs text-muted-foreground">Pledge vs today rate, LTV safety, P&L</p>
            </CardHeader>
            <CardContent className="p-0">
              {loanRows.length === 0 ? (
                <p className="p-4 text-center text-sm text-muted-foreground">No active loans</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Loan / Customer</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Pledge → Today</TableHead>
                      <TableHead className="text-right">Loan / Due</TableHead>
                      <TableHead className="text-right">LTV</TableHead>
                      <TableHead className="text-right">Accrued Int.</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loanRows.map(({ l, todayR, pledgeR, ltv, accruedInterest, totalDue, safety }) => (
                      <TableRow key={l.id}>
                        <TableCell>
                          <p className="font-medium text-sm">{l.customerName || custMap.get(l.customerId) || "—"}</p>
                          <p className="text-xs text-muted-foreground">
                            {l.id.slice(0, 8)} · {formatDate(l.startDate)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm capitalize">
                            {l.collateralMetal} {l.collateralPurity.toUpperCase()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {l.collateralWeightGrams}g · {l.notes}
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-xs text-muted-foreground">
                            ₹{pledgeR}/g → <span className="font-medium text-foreground">₹{todayR}/g</span>
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-sm font-medium">{formatCurrency(l.loanAmount)}</p>
                          <p className="text-xs text-muted-foreground">due {formatCurrency(totalDue)}</p>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={safety === "safe" ? "secondary" : safety === "moderate" ? "outline" : "destructive"}>
                            {ltv}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-sm font-medium text-success">+{formatCurrency(accruedInterest)}</p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="purchases" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Old Jewellery Bought — Resale Outlook</CardTitle>
              <p className="text-xs text-muted-foreground">Cost vs sell today, break-even & projected profit</p>
            </CardHeader>
            <CardContent className="p-0">
              {purchaseRows.length === 0 ? (
                <p className="p-4 text-center text-sm text-muted-foreground">No purchases</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Purchase</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Buy → Today</TableHead>
                      <TableHead className="text-right">Cost / Sell</TableHead>
                      <TableHead className="text-right">Break-even</TableHead>
                      <TableHead className="text-right">Projected P/L</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchaseRows.map(({ p, todayR, netSellValue, refiningLoss, breakEvenRate, projectedProfit }) => (
                      <TableRow key={p.id}>
                        <TableCell>
                          <p className="font-medium text-sm">{p.id.slice(0, 8)}</p>
                          <p className="text-xs text-muted-foreground">
                            {p.customerName || custMap.get(p.customerId) || "—"} · {formatDate(p.purchaseDate)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm capitalize">{p.itemType}</p>
                          <p className="text-xs text-muted-foreground">
                            {p.weightGrams}g {p.metalType} {p.purity.toUpperCase()}
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-xs text-muted-foreground">
                            ₹{p.ratePerGram}/g → <span className="font-medium text-foreground">₹{todayR}/g</span>
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-xs">Cost: {formatCurrency(p.totalAmount)}</p>
                          <p className="text-xs text-muted-foreground">
                            Sell: {formatCurrency(netSellValue)}{" "}
                            <span className="text-destructive">(−{formatCurrency(refiningLoss)} ref)</span>
                          </p>
                        </TableCell>
                        <TableCell className="text-right text-sm">₹{breakEvenRate}/g</TableCell>
                        <TableCell className="text-right">
                          <p className={`text-sm font-medium ${projectedProfit >= 0 ? "text-success" : "text-destructive"}`}>
                            {projectedProfit >= 0 ? "+" : ""}
                            {formatCurrency(projectedProfit)}
                          </p>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pnl" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-heading">Profit by Source ({period})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Accrued interest (all active loans)", value: interestAccrued, color: "text-success" },
                  { label: "Making charges", value: makingChargesEarned, color: "text-success" },
                  { label: "Resale profit (projected)", value: resaleProfit, color: "text-success" },
                  { label: "Expenses (est.)", value: -expensesEstimate, color: "text-destructive" },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className={`font-medium ${row.color}`}>
                      {row.value >= 0 ? "+" : ""}
                      {formatCurrency(row.value)}
                    </span>
                  </div>
                ))}
                <div className="border-t pt-3 flex justify-between items-center">
                  <span className="font-medium">Net Profit</span>
                  <span className={`font-heading text-lg ${netProfit >= 0 ? "text-success" : "text-destructive"}`}>
                    {formatCurrency(netProfit)}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-heading">Loan Portfolio Health</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total disbursed</span>
                  <span className="font-medium">{formatCurrency(totalDisbursed)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Collateral value (today)</span>
                  <span className="font-medium">{formatCurrency(totalInventoryValue)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Portfolio LTV</span>
                  <Badge variant={portfolioLTV < 60 ? "secondary" : portfolioLTV < 75 ? "outline" : "destructive"}>
                    {portfolioLTV}% {portfolioLTV >= 75 && "⚠"}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Overdue loans</span>
                  <span className={`font-medium ${overdueLoans.length > 0 ? "text-destructive" : ""}`}>
                    {overdueLoans.length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
