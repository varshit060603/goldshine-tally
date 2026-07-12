import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { goldRates, formatCurrency } from "@/data/dummy";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function GoldRates() {
  const latest = goldRates[goldRates.length - 1];
  const prev = goldRates[goldRates.length - 2];

  const chartData = goldRates.map(r => ({
    date: r.rateDate.slice(5),
    "24K": r.rate24kPerGram,
    "22K": r.rate22kPerGram,
    "18K": r.rate18kPerGram,
    Silver: r.silverRatePerGram,
  }));

  const diff = (curr: number, prev: number) => {
    const d = curr - prev;
    return d >= 0 ? `+${d}` : String(d);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-heading">Gold & Silver Rates</h1>
        <p className="text-sm text-muted-foreground">Daily rates and trends</p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-5">
          <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Today — {latest.rateDate}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Gold 24K", val: latest.rate24kPerGram, prev: prev.rate24kPerGram },
              { label: "Gold 22K", val: latest.rate22kPerGram, prev: prev.rate22kPerGram },
              { label: "Gold 18K", val: latest.rate18kPerGram, prev: prev.rate18kPerGram },
              { label: "Silver", val: latest.silverRatePerGram, prev: prev.silverRatePerGram },
            ].map(r => (
              <div key={r.label}>
                <p className="text-xs text-muted-foreground">{r.label}</p>
                <p className="text-xl font-heading">{formatCurrency(r.val)}<span className="text-xs font-body text-muted-foreground">/g</span></p>
                <p className={`text-xs ${r.val >= r.prev ? "text-success" : "text-destructive"}`}>{diff(r.val, r.prev)} from yesterday</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg font-heading">Gold Rate Trend (90 Days)</CardTitle></CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(35 20% 88%)" />
                <XAxis dataKey="date" fontSize={10} tick={{ fill: "hsl(30 8% 50%)" }} interval={6} />
                <YAxis fontSize={10} tick={{ fill: "hsl(30 8% 50%)" }} />
                <Tooltip />
                <Line type="monotone" dataKey="24K" stroke="hsl(25 80% 50%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="22K" stroke="hsl(38 70% 45%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="18K" stroke="hsl(45 50% 55%)" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg font-heading">Silver Rate Trend (90 Days)</CardTitle></CardHeader>
        <CardContent>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(35 20% 88%)" />
                <XAxis dataKey="date" fontSize={10} tick={{ fill: "hsl(30 8% 50%)" }} interval={6} />
                <YAxis fontSize={10} tick={{ fill: "hsl(30 8% 50%)" }} />
                <Tooltip />
                <Line type="monotone" dataKey="Silver" stroke="hsl(0 0% 55%)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Rate table */}
      <Card>
        <CardHeader><CardTitle className="text-lg font-heading">Recent Rates</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-xs">
                  <th className="text-left py-2">Date</th>
                  <th className="text-right py-2">24K</th>
                  <th className="text-right py-2">22K</th>
                  <th className="text-right py-2">18K</th>
                  <th className="text-right py-2">Silver</th>
                </tr>
              </thead>
              <tbody>
                {goldRates.slice(-15).reverse().map(r => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="py-2">{r.rateDate}</td>
                    <td className="text-right">{formatCurrency(r.rate24kPerGram)}</td>
                    <td className="text-right">{formatCurrency(r.rate22kPerGram)}</td>
                    <td className="text-right">{formatCurrency(r.rate18kPerGram)}</td>
                    <td className="text-right">{formatCurrency(r.silverRatePerGram)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
