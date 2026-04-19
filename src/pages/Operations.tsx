import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  loans, purchases, loanPayments, todayRate, goldRates,
  formatCurrency, getCustomer, totalLoansDue, goldHoldings, silverHoldings,
} from "@/data/dummy";
import {
  TrendingUp, TrendingDown, AlertTriangle, IndianRupee, Scale,
  Clock, Activity, BarChart3, Target, Flame,
} from "lucide-react";

type Period = "daily" | "monthly" | "yearly";

// Map purity → conversion factor to 24K equivalent
const purityFactor = (p: string) => {
  if (p.includes("24")) return 1;
  if (p.includes("22")) return 22 / 24;
  if (p.includes("18")) return 18 / 24;
  if (p.includes("16")) return 16 / 24;
  if (p.includes("14")) return 14 / 24;
  return 0.92; // fallback
};

const todayRateFor = (metal: "gold" | "silver", purity: string) => {
  if (metal === "silver") return todayRate.silverRatePerGram;
  if (purity.includes("24")) return todayRate.rate24kPerGram;
  if (purity.includes("22")) return todayRate.rate22kPerGram;
  if (purity.includes("18")) return todayRate.rate18kPerGram;
  return Math.round(todayRate.rate24kPerGram * purityFactor(purity));
};

export default function Operations() {
  const [period, setPeriod] = useState<Period>("monthly");

  // ===== KPIs =====
  const now = new Date();
  const periodStart = useMemo(() => {
    const d = new Date(now);
    if (period === "daily") d.setDate(d.getDate() - 1);
    else if (period === "monthly") d.setMonth(d.getMonth() - 1);
    else d.setFullYear(d.getFullYear() - 1);
    return d.toISOString().split("T")[0];
  }, [period]);

  const interestEarned = loanPayments
    .filter(p => p.paymentDate >= periodStart)
    .reduce((s, p) => s + p.interestPaid, 0);

  const makingChargesEarned = purchases
    .filter(p => p.purchaseDate >= periodStart)
    .reduce((s, p) => s + p.makingCharges, 0);

  // Estimated expenses (rent, salaries, utilities) — dummy
  const expenses = period === "daily" ? 1500 : period === "monthly" ? 45000 : 540000;
  const penalties = loans.filter(l => l.status === "overdue").length * 500;
  const netProfit = interestEarned + makingChargesEarned + penalties - expenses;

  const inventoryValueGold = loans
    .filter(l => l.status !== "closed" && l.collateralMetal === "gold")
    .reduce((s, l) => s + l.collateralWeightGrams * todayRateFor("gold", l.collateralPurity), 0);
  const inventoryValueSilver = loans
    .filter(l => l.status !== "closed" && l.collateralMetal === "silver")
    .reduce((s, l) => s + l.collateralWeightGrams * todayRate.silverRatePerGram, 0);
  const totalInventoryValue = Math.round(inventoryValueGold + inventoryValueSilver);

  const inventoryCostBasis = loans
    .filter(l => l.status !== "closed")
    .reduce((s, l) => s + l.collateralValue, 0);
  const unrealizedGain = totalInventoryValue - inventoryCostBasis;

  const activeLoans = loans.filter(l => l.status !== "closed");
  const overdueLoans = loans.filter(l => l.status === "overdue");

  // ===== Loan rows =====
  const loanRows = activeLoans.map(l => {
    const todayR = todayRateFor(l.collateralMetal, l.collateralPurity);
    const pledgeR = Math.round(l.collateralValue / l.collateralWeightGrams);
    const currentValue = Math.round(l.collateralWeightGrams * todayR);
    const ltv = Math.round((l.loanAmount / currentValue) * 100);
    const monthsElapsed = Math.max(1, Math.round(
      (now.getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24 * 30)
    ));
    const accruedInterest = Math.round((l.loanAmount * l.interestRatePercent / 100 / 12) * monthsElapsed);
    const totalDue = l.loanAmount + accruedInterest - l.totalPaid;
    const profitIfClosed = accruedInterest;
    const safety = ltv < 60 ? "safe" : ltv < 75 ? "moderate" : "risky";
    return { l, todayR, pledgeR, currentValue, ltv, accruedInterest, totalDue, profitIfClosed, safety };
  });

  // ===== Purchase rows =====
  const purchaseRows = purchases.map(p => {
    const todayR = todayRateFor(p.metalType, p.purity);
    const todaySellValue = Math.round(p.weightGrams * todayR);
    const refiningLoss = Math.round(p.weightGrams * todayR * 0.03); // 3% refining
    const netSellValue = todaySellValue - refiningLoss;
    const breakEvenRate = Math.round(p.totalAmount / p.weightGrams);
    const projectedProfit = netSellValue - p.totalAmount;
    return { p, todayR, todaySellValue, refiningLoss, netSellValue, breakEvenRate, projectedProfit };
  });

  // ===== Overall P&L =====
  const totalInterestAllTime = loanPayments.reduce((s, p) => s + p.interestPaid, 0);
  const totalMakingAllTime = purchases.reduce((s, p) => s + p.makingCharges, 0);
  const totalPenalties = penalties;
  const totalExpenses = expenses;
  const resaleProfit = purchaseRows.reduce((s, r) => s + Math.max(0, r.projectedProfit), 0);

  const portfolioLTV = activeLoans.length > 0
    ? Math.round((activeLoans.reduce((s, l) => s + l.loanAmount, 0) /
        loanRows.reduce((s, r) => s + r.currentValue, 0)) * 100)
    : 0;

  const rateDropRiskPct = 10; // simulate 10% drop scenario
  const valueAfterDrop = Math.round(totalInventoryValue * (1 - rateDropRiskPct / 100));
  const exposureAfterDrop = Math.round(activeLoans.reduce((s, l) => s + l.loanAmount, 0) - valueAfterDrop);

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-heading">Operations & P&L</h1>
          <p className="text-sm text-muted-foreground">Single-pane view of business health</p>
        </div>
        <ToggleGroup type="single" value={period} onValueChange={(v) => v && setPeriod(v as Period)} variant="outline" size="sm">
          <ToggleGroupItem value="daily">Daily</ToggleGroupItem>
          <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
          <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <Card className={netProfit >= 0 ? "border-success/30" : "border-destructive/30"}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Net Profit ({period})</p>
              {netProfit >= 0 ? <TrendingUp className="h-3.5 w-3.5 text-success" /> : <TrendingDown className="h-3.5 w-3.5 text-destructive" />}
            </div>
            <p className={`text-xl font-heading ${netProfit >= 0 ? "text-success" : "text-destructive"}`}>{formatCurrency(netProfit)}</p>
            <p className="text-[10px] text-muted-foreground mt-1">Interest + Making − Expenses</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Inventory Value</p>
              <Scale className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <p className="text-xl font-heading">{formatCurrency(totalInventoryValue)}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{goldHoldings()}g gold · {silverHoldings()}g silver</p>
          </CardContent>
        </Card>
        <Card className={unrealizedGain >= 0 ? "border-success/30" : "border-destructive/30"}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Unrealized Gain</p>
              <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <p className={`text-xl font-heading ${unrealizedGain >= 0 ? "text-success" : "text-destructive"}`}>
              {unrealizedGain >= 0 ? "+" : ""}{formatCurrency(unrealizedGain)}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">Paper profit on stock</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Active Loans</p>
              <Activity className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <p className="text-xl font-heading">{activeLoans.length}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{formatCurrency(totalLoansDue())} outstanding</p>
          </CardContent>
        </Card>
        <Card className={overdueLoans.length > 0 ? "border-destructive/30 bg-destructive/5" : ""}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Overdue Alerts</p>
              <AlertTriangle className={`h-3.5 w-3.5 ${overdueLoans.length > 0 ? "text-destructive" : "text-muted-foreground"}`} />
            </div>
            <p className={`text-xl font-heading ${overdueLoans.length > 0 ? "text-destructive" : ""}`}>{overdueLoans.length}</p>
            <p className="text-[10px] text-muted-foreground mt-1">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs: Loans / Purchases / P&L */}
      <Tabs defaultValue="loans">
        <TabsList>
          <TabsTrigger value="loans">Loan Portfolio</TabsTrigger>
          <TabsTrigger value="purchases">Purchase Inventory</TabsTrigger>
          <TabsTrigger value="pnl">Overall P&L</TabsTrigger>
        </TabsList>

        {/* ===== LOAN TABLE ===== */}
        <TabsContent value="loans" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Pledged Items — Loan Book</CardTitle>
              <p className="text-xs text-muted-foreground">Weight, purity, pledge vs today rate, repayment, LTV safety, P&L</p>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Loan / Customer</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Pledge → Today</TableHead>
                    <TableHead className="text-right">Loan / Due</TableHead>
                    <TableHead className="text-right">LTV</TableHead>
                    <TableHead className="text-right">Profit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loanRows.map(({ l, todayR, pledgeR, currentValue, ltv, accruedInterest, totalDue, profitIfClosed, safety }) => {
                    const cust = getCustomer(l.customerId);
                    const rateDelta = todayR - pledgeR;
                    return (
                      <TableRow key={l.id}>
                        <TableCell>
                          <p className="font-medium text-sm">{cust?.fullName}</p>
                          <p className="text-xs text-muted-foreground">{l.id} · {l.startDate}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm capitalize">{l.collateralMetal} {l.collateralPurity}</p>
                          <p className="text-xs text-muted-foreground">{l.collateralWeightGrams}g · {l.notes}</p>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-xs text-muted-foreground">₹{pledgeR}/g → <span className="font-medium text-foreground">₹{todayR}/g</span></p>
                          <p className={`text-xs ${rateDelta >= 0 ? "text-success" : "text-destructive"}`}>
                            {rateDelta >= 0 ? "+" : ""}{formatCurrency(rateDelta * l.collateralWeightGrams)}
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-sm font-medium">{formatCurrency(l.loanAmount)}</p>
                          <p className="text-xs text-muted-foreground">+{formatCurrency(accruedInterest)} int · due {formatCurrency(totalDue)}</p>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={safety === "safe" ? "secondary" : safety === "moderate" ? "outline" : "destructive"}>
                            {ltv}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-sm font-medium text-success">+{formatCurrency(profitIfClosed)}</p>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== PURCHASE TABLE ===== */}
        <TabsContent value="purchases" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-heading">Old Jewellery Bought — Resale Outlook</CardTitle>
              <p className="text-xs text-muted-foreground">Cost vs sell, refining loss, break-even & projected profit if sold today</p>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Purchase</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Buy → Today Rate</TableHead>
                    <TableHead className="text-right">Cost / Sell</TableHead>
                    <TableHead className="text-right">Break-even</TableHead>
                    <TableHead className="text-right">Projected P/L</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchaseRows.map(({ p, todayR, todaySellValue, refiningLoss, netSellValue, breakEvenRate, projectedProfit }) => {
                    const cust = getCustomer(p.customerId);
                    return (
                      <TableRow key={p.id}>
                        <TableCell>
                          <p className="font-medium text-sm">{p.id}</p>
                          <p className="text-xs text-muted-foreground">{cust?.fullName} · {p.purchaseDate}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm capitalize">{p.itemType}</p>
                          <p className="text-xs text-muted-foreground">{p.weightGrams}g {p.metalType} {p.purity}</p>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-xs text-muted-foreground">₹{p.ratePerGram}/g → <span className="font-medium text-foreground">₹{todayR}/g</span></p>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="text-xs">Cost: {formatCurrency(p.totalAmount)}</p>
                          <p className="text-xs text-muted-foreground">Sell: {formatCurrency(netSellValue)} <span className="text-destructive">(−{formatCurrency(refiningLoss)} ref)</span></p>
                        </TableCell>
                        <TableCell className="text-right text-sm">₹{breakEvenRate}/g</TableCell>
                        <TableCell className="text-right">
                          <p className={`text-sm font-medium ${projectedProfit >= 0 ? "text-success" : "text-destructive"}`}>
                            {projectedProfit >= 0 ? "+" : ""}{formatCurrency(projectedProfit)}
                          </p>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== P&L ===== */}
        <TabsContent value="pnl" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Profit by source */}
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base font-heading">Profit by Source ({period})</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Interest income", value: interestEarned, color: "text-success" },
                  { label: "Making charges", value: makingChargesEarned, color: "text-success" },
                  { label: "Resale profit (projected)", value: resaleProfit, color: "text-success" },
                  { label: "Penalties", value: penalties, color: "text-success" },
                  { label: "Expenses (rent, salary, utilities)", value: -expenses, color: "text-destructive" },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className={`font-medium ${row.color}`}>{row.value >= 0 ? "+" : ""}{formatCurrency(row.value)}</span>
                  </div>
                ))}
                <div className="border-t pt-3 flex justify-between items-center">
                  <span className="font-medium">Net Profit</span>
                  <span className={`font-heading text-lg ${netProfit >= 0 ? "text-success" : "text-destructive"}`}>{formatCurrency(netProfit)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Portfolio health */}
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base font-heading">Loan Portfolio Health</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total disbursed</span><span className="font-medium">{formatCurrency(activeLoans.reduce((s, l) => s + l.loanAmount, 0))}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Collateral value (today)</span><span className="font-medium">{formatCurrency(totalInventoryValue)}</span></div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Portfolio LTV</span>
                  <Badge variant={portfolioLTV < 60 ? "secondary" : portfolioLTV < 75 ? "outline" : "destructive"}>
                    {portfolioLTV}% {portfolioLTV >= 75 && "⚠ risky"}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Overdue loans</span><span className={`font-medium ${overdueLoans.length > 0 ? "text-destructive" : ""}`}>{overdueLoans.length}</span></div>
                <div className="border-t pt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Gold unrealized</p>
                    <p className="text-sm font-medium text-success">+{formatCurrency(Math.round(inventoryValueGold - inventoryCostBasis * (inventoryValueGold / Math.max(1, totalInventoryValue))))}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Silver unrealized</p>
                    <p className="text-sm font-medium text-success">+{formatCurrency(Math.round(inventoryValueSilver - inventoryCostBasis * (inventoryValueSilver / Math.max(1, totalInventoryValue))))}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Action drill-down buttons */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-3">Quick Actions</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button variant="outline" className="h-auto py-3 justify-start" onClick={() => alert(`${overdueLoans.length} overdue loan(s):\n${overdueLoans.map(l => `${l.id} · ${getCustomer(l.customerId)?.fullName} · ${formatCurrency(l.loanAmount - l.totalPaid)}`).join("\n") || "None"}`)}>
              <AlertTriangle className="h-4 w-4 mr-2 text-destructive" />
              <div className="text-left">
                <p className="text-sm font-medium">Overdue Loans</p>
                <p className="text-xs text-muted-foreground">{overdueLoans.length} need follow-up</p>
              </div>
            </Button>
            <Button variant="outline" className="h-auto py-3 justify-start" onClick={() => {
              const top = [...purchaseRows].sort((a, b) => b.projectedProfit - a.projectedProfit).slice(0, 3);
              alert(`Best to sell now:\n${top.map(t => `${t.p.id} · ${t.p.itemType} · profit ${formatCurrency(t.projectedProfit)}`).join("\n")}`);
            }}>
              <Target className="h-4 w-4 mr-2 text-success" />
              <div className="text-left">
                <p className="text-sm font-medium">Best Sell Timing</p>
                <p className="text-xs text-muted-foreground">Top 3 resale opportunities</p>
              </div>
            </Button>
            <Button variant="outline" className="h-auto py-3 justify-start" onClick={() => alert(`If gold drops ${rateDropRiskPct}%:\nInventory value → ${formatCurrency(valueAfterDrop)}\nUnder-collateralised exposure: ${formatCurrency(Math.max(0, exposureAfterDrop))}`)}>
              <Flame className="h-4 w-4 mr-2 text-destructive" />
              <div className="text-left">
                <p className="text-sm font-medium">Rate-Drop Risk</p>
                <p className="text-xs text-muted-foreground">−{rateDropRiskPct}% scenario</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
