import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  todayRate, goldRates, customers, loans, purchases,
  totalLoansDisbursed, totalLoansDue, totalPurchaseRevenue, totalPurchaseDue,
  goldHoldings, silverHoldings, formatCurrency, getCustomer,
} from "@/data/dummy";
import { Users, IndianRupee, TrendingUp, TrendingDown, Scale, ArrowLeftRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const activeLoans = loans.filter(l => l.status !== "closed");
  const overdueLoans = loans.filter(l => l.status === "overdue");

  const rateChartData = goldRates.slice(-30).map(r => ({
    date: r.rateDate.slice(5),
    "22K": r.rate22kPerGram,
    "24K": r.rate24kPerGram,
    Silver: r.silverRatePerGram,
  }));

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-heading">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your pawnshop business</p>
      </div>

      {/* Today's rates */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-5">
          <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Today's Rates — {todayRate.rateDate}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div><p className="text-xs text-muted-foreground">Gold 24K</p><p className="text-xl font-heading">{formatCurrency(todayRate.rate24kPerGram)}<span className="text-xs font-body text-muted-foreground">/g</span></p></div>
            <div><p className="text-xs text-muted-foreground">Gold 22K</p><p className="text-xl font-heading">{formatCurrency(todayRate.rate22kPerGram)}<span className="text-xs font-body text-muted-foreground">/g</span></p></div>
            <div><p className="text-xs text-muted-foreground">Gold 18K</p><p className="text-xl font-heading">{formatCurrency(todayRate.rate18kPerGram)}<span className="text-xs font-body text-muted-foreground">/g</span></p></div>
            <div><p className="text-xs text-muted-foreground">Silver</p><p className="text-xl font-heading">{formatCurrency(todayRate.silverRatePerGram)}<span className="text-xs font-body text-muted-foreground">/g</span></p></div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={String(customers.length)} icon={Users} variant="primary" />
        <StatCard title="Active Loans" value={String(activeLoans.length)} subtitle={`${overdueLoans.length} overdue`} icon={ArrowLeftRight} variant="warning" />
        <StatCard title="Loans Outstanding" value={formatCurrency(totalLoansDue())} subtitle={`Disbursed: ${formatCurrency(totalLoansDisbursed())}`} icon={TrendingDown} variant="destructive" />
        <StatCard title="Purchase Revenue" value={formatCurrency(totalPurchaseRevenue())} subtitle={`Due: ${formatCurrency(totalPurchaseDue())}`} icon={TrendingUp} variant="success" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Gold Holdings" value={`${goldHoldings()}g`} subtitle="From active loans" icon={Scale} variant="primary" />
        <StatCard title="Silver Holdings" value={`${silverHoldings()}g`} subtitle="From active loans" icon={Scale} />
        <StatCard title="This Month Purchases" value={String(purchases.filter(p => p.purchaseDate >= "2026-04-01").length)} icon={IndianRupee} />
        <StatCard title="This Month Loans" value={String(loans.filter(l => l.startDate >= "2026-04-01").length)} icon={ArrowLeftRight} />
      </div>

      {/* Gold rate trend */}
      <Card>
        <CardHeader><CardTitle className="text-lg font-heading">Gold & Silver Rate Trend (30 Days)</CardTitle></CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rateChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(35 20% 88%)" />
                <XAxis dataKey="date" fontSize={11} tick={{ fill: "hsl(30 8% 50%)" }} />
                <YAxis fontSize={11} tick={{ fill: "hsl(30 8% 50%)" }} />
                <Tooltip />
                <Line type="monotone" dataKey="22K" stroke="hsl(38 70% 45%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="24K" stroke="hsl(25 80% 50%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Silver" stroke="hsl(0 0% 60%)" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Recent transactions */}
      <Card>
        <CardHeader><CardTitle className="text-lg font-heading">Recent Transactions</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...loans.slice(0, 3).map(l => ({ type: "loan" as const, date: l.startDate, amount: l.loanAmount, customer: getCustomer(l.customerId)?.fullName, status: l.status, id: l.id })),
              ...purchases.slice(0, 3).map(p => ({ type: "purchase" as const, date: p.purchaseDate, amount: p.totalAmount, customer: getCustomer(p.customerId)?.fullName, status: "completed" as const, id: p.id }))
            ].sort((a, b) => b.date.localeCompare(a.date)).map(tx => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b last:border-0 cursor-pointer hover:bg-muted/30 -mx-2 px-2 rounded"
                onClick={() => navigate(`/transactions`)}>
                <div className="flex items-center gap-3">
                  <Badge variant={tx.type === "loan" ? "outline" : "secondary"} className="text-xs">
                    {tx.type === "loan" ? "Loan" : "Purchase"}
                  </Badge>
                  <div>
                    <p className="text-sm font-medium">{tx.customer}</p>
                    <p className="text-xs text-muted-foreground">{tx.date} · {tx.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatCurrency(tx.amount)}</p>
                  <Badge variant={tx.status === "overdue" ? "destructive" : tx.status === "active" ? "outline" : "secondary"} className="text-[10px]">
                    {tx.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
