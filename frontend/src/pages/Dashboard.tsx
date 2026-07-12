import { useEffect, useState } from "react";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/api";
import { api, toUiGoldRate, type UiGoldRate } from "@/lib/api";
import { Users, IndianRupee, TrendingUp, TrendingDown, Scale, ArrowLeftRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type DashboardData = {
  customers?: { total?: number };
  loans?: {
    active_count?: number;
    overdue_count?: number;
    disbursed?: number;
    outstanding?: number;
    this_month_count?: number;
    total_count?: number;
  };
  purchases?: {
    revenue?: number;
    due?: number;
    this_month_count?: number;
    total_count?: number;
  };
  holdings?: {
    gold_grams?: number;
    silver_grams?: number;
  };
  transactions?: { total?: number };
  todays_rate?: any;
  rate_trend_30d?: TrendPoint[];
  recent_transactions?: Array<{
    id: string;
    type: "loan" | "purchase";
    date: string;
    amount: number;
    customer_name?: string;
    status?: string;
  }>;
};

type TrendPoint = {
  rate_date?: string;
  date?: string;
  gold_22k?: number;
  gold_24k?: number;
  silver?: number;
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [todayRate, setTodayRate] = useState<UiGoldRate | null>(null);
  const [trend, setTrend] = useState<TrendPoint[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [d, latest, tr] = await Promise.allSettled([
          api.getDashboard(),
          api.latestRate(),
          api.rateTrend(30),
        ]);
        if (cancelled) return;
        if (d.status === "fulfilled") setDashboard(d.value as DashboardData);
        if (latest.status === "fulfilled") setTodayRate(toUiGoldRate(latest.value));
        if (tr.status === "fulfilled") {
          const raw = tr.value;
          const arr: TrendPoint[] = Array.isArray(raw)
            ? raw
            : Array.isArray((raw as any)?.trend)
              ? (raw as any).trend
              : Array.isArray((raw as any)?.points)
                ? (raw as any).points
                : [];
          setTrend(arr);
        }
      } catch (err: any) {
        toast.error(err?.message || "Failed to load dashboard");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const customersTotal = dashboard?.customers?.total ?? 0;
  const activeLoans = dashboard?.loans?.active_count ?? 0;
  const overdueLoans = dashboard?.loans?.overdue_count ?? 0;
  const loansDisbursed = dashboard?.loans?.disbursed ?? 0;
  const loansDue = dashboard?.loans?.outstanding ?? 0;
  const loansThisMonth = dashboard?.loans?.this_month_count ?? 0;
  const purchaseRevenue = dashboard?.purchases?.revenue ?? 0;
  const purchaseDue = dashboard?.purchases?.due ?? 0;
  const purchasesThisMonth = dashboard?.purchases?.this_month_count ?? 0;
  const goldGrams = dashboard?.holdings?.gold_grams ?? 0;
  const silverGrams = dashboard?.holdings?.silver_grams ?? 0;
  const totalLoans = dashboard?.loans?.total_count ?? 0;
  const totalPurchases = dashboard?.purchases?.total_count ?? 0;
  const totalTransactions = dashboard?.transactions?.total ?? 0;

  // Prefer trend from dashboard payload; fall back to /gold-rates/trend if fetched separately.
  const trendPoints: TrendPoint[] =
    (dashboard?.rate_trend_30d && dashboard.rate_trend_30d.length ? dashboard.rate_trend_30d : trend) || [];

  const rateChartData = trendPoints.map((r) => ({
    date: (r.rate_date || r.date || "").slice(5),
    "22K": r.gold_22k,
    "24K": r.gold_24k,
    Silver: r.silver,
  }));

  const recent = dashboard?.recent_transactions || [];

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-heading">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          {loading ? "Loading…" : "Overview of your pawnshop business"}
        </p>
      </div>

      {/* Today's rates */}
      {todayRate && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">
              Today's Rates — {formatDate(todayRate.rateDate)}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div><p className="text-xs text-muted-foreground">Gold 24K</p><p className="text-xl font-heading">{formatCurrency(todayRate.rate24kPerGram)}<span className="text-xs font-body text-muted-foreground">/g</span></p></div>
              <div><p className="text-xs text-muted-foreground">Gold 22K</p><p className="text-xl font-heading">{formatCurrency(todayRate.rate22kPerGram)}<span className="text-xs font-body text-muted-foreground">/g</span></p></div>
              <div><p className="text-xs text-muted-foreground">Gold 18K</p><p className="text-xl font-heading">{formatCurrency(todayRate.rate18kPerGram)}<span className="text-xs font-body text-muted-foreground">/g</span></p></div>
              <div><p className="text-xs text-muted-foreground">Silver</p><p className="text-xl font-heading">{formatCurrency(todayRate.silverRatePerGram)}<span className="text-xs font-body text-muted-foreground">/g</span></p></div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Customers" value={String(customersTotal)} icon={Users} variant="primary" />
        <StatCard title="Active Loans" value={String(activeLoans)} subtitle={`${overdueLoans} overdue`} icon={ArrowLeftRight} variant="warning" />
        <StatCard title="Loans Outstanding" value={formatCurrency(loansDue)} subtitle={`Disbursed: ${formatCurrency(loansDisbursed)}`} icon={TrendingDown} variant="destructive" />
        <StatCard title="Purchase Revenue" value={formatCurrency(purchaseRevenue)} subtitle={`Due: ${formatCurrency(purchaseDue)}`} icon={TrendingUp} variant="success" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Gold Holdings" value={`${goldGrams}g`} subtitle="From active loans" icon={Scale} variant="primary" />
        <StatCard title="Silver Holdings" value={`${silverGrams}g`} subtitle="From active loans" icon={Scale} />
        <StatCard title="Total Purchases" value={String(totalPurchases)} subtitle={`${purchasesThisMonth} this month`} icon={IndianRupee} />
        <StatCard title="Total Loans" value={String(totalLoans)} subtitle={`${loansThisMonth} this month · ${totalTransactions} txns total`} icon={ArrowLeftRight} />
      </div>

      {/* Gold rate trend */}
      <Card>
        <CardHeader><CardTitle className="text-lg font-heading">Gold & Silver Rate Trend (30 Days)</CardTitle></CardHeader>
        <CardContent>
          <div className="h-64">
            {rateChartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                {loading ? "Loading trend…" : "No rate data yet"}
              </div>
            ) : (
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
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent transactions */}
      {recent.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-lg font-heading">Recent Transactions</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recent.map((tx) => (
                <div
                  key={`${tx.type}-${tx.id}`}
                  className="flex items-center justify-between py-2 border-b last:border-0 cursor-pointer hover:bg-muted/30 -mx-2 px-2 rounded"
                  onClick={() => navigate(`/transactions`)}
                >
                  <div className="flex items-center gap-3">
                    <Badge variant={tx.type === "loan" ? "outline" : "secondary"} className="text-xs">
                      {tx.type === "loan" ? "Loan" : "Purchase"}
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">{tx.customer_name || "—"}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(tx.date)} · {String(tx.id).slice(0, 8)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{formatCurrency(tx.amount)}</p>
                    {tx.status && (
                      <Badge
                        variant={tx.status === "overdue" ? "destructive" : tx.status === "active" ? "outline" : "secondary"}
                        className="text-[10px]"
                      >
                        {tx.status}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
