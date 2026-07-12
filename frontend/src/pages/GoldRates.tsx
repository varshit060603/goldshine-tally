import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { api, formatCurrency, formatDate, toUiGoldRate, type GoldRateOut } from "@/lib/api";

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

export default function GoldRates() {
  const qc = useQueryClient();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<GoldRateOut | null>(null);
  const [form, setForm] = useState({
    rate_date: todayStr(),
    gold_24k: "",
    gold_22k: "",
    gold_18k: "",
    silver: "",
  });

  const { data: ratesRaw = [], isLoading } = useQuery({
    queryKey: ["gold-rates"],
    queryFn: () => api.listRates(),
  });

  const rates = (ratesRaw as GoldRateOut[])
    .map(toUiGoldRate)
    .sort((a, b) => a.rateDate.localeCompare(b.rateDate));

  const latest = rates[rates.length - 1];
  const prev = rates[rates.length - 2];

  const chartData = rates.map((r) => ({
    date: r.rateDate.slice(5),
    "24K": r.rate24kPerGram,
    "22K": r.rate22kPerGram,
    "18K": r.rate18kPerGram,
    Silver: r.silverRatePerGram,
  }));

  const addMutation = useMutation({
    mutationFn: (payload: any) => api.addRate(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["gold-rates"] });
      toast.success("Rate added");
      setAddOpen(false);
      setForm({ rate_date: todayStr(), gold_24k: "", gold_22k: "", gold_18k: "", silver: "" });
    },
    onError: (e: any) => toast.error(e?.message || "Failed to add rate"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => api.updateRate(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["gold-rates"] });
      toast.success("Rate updated");
      setEditing(null);
    },
    onError: (e: any) => toast.error(e?.message || "Failed to update"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteRate(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["gold-rates"] });
      toast.success("Rate deleted");
    },
    onError: (e: any) => toast.error(e?.message || "Failed to delete"),
  });

  const handleAdd = () => {
    const g24 = parseFloat(form.gold_24k);
    const g22 = parseFloat(form.gold_22k);
    const g18 = parseFloat(form.gold_18k);
    const s = parseFloat(form.silver);
    if ([g24, g22, g18, s].some((v) => !v || v <= 0)) {
      toast.error("Enter all rates");
      return;
    }
    addMutation.mutate({
      rate_date: form.rate_date,
      gold_24k: g24,
      gold_22k: g22,
      gold_18k: g18,
      silver: s,
    });
  };

  const handleEditSave = () => {
    if (!editing) return;
    updateMutation.mutate({
      id: editing.id,
      payload: {
        gold_24k: editing.gold_24k,
        gold_22k: editing.gold_22k,
        gold_18k: editing.gold_18k,
        silver: editing.silver,
      },
    });
  };

  const diff = (curr: number, previous: number) => {
    const d = curr - previous;
    return d >= 0 ? `+${d}` : String(d);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-heading">Gold & Silver Rates</h1>
          <p className="text-sm text-muted-foreground">Daily rates and trends</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" /> Add Today's Rate
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-heading">Add Rate</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>Date</Label>
                <Input type="date" value={form.rate_date} onChange={(e) => setForm({ ...form, rate_date: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Gold 24K (₹/g)</Label>
                  <Input type="number" value={form.gold_24k} onChange={(e) => setForm({ ...form, gold_24k: e.target.value })} />
                </div>
                <div>
                  <Label>Gold 22K (₹/g)</Label>
                  <Input type="number" value={form.gold_22k} onChange={(e) => setForm({ ...form, gold_22k: e.target.value })} />
                </div>
                <div>
                  <Label>Gold 18K (₹/g)</Label>
                  <Input type="number" value={form.gold_18k} onChange={(e) => setForm({ ...form, gold_18k: e.target.value })} />
                </div>
                <div>
                  <Label>Silver (₹/g)</Label>
                  <Input type="number" value={form.silver} onChange={(e) => setForm({ ...form, silver: e.target.value })} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAdd} disabled={addMutation.isPending}>
                {addMutation.isPending ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading rates…</p>
      ) : !latest ? (
        <Card>
          <CardContent className="p-6 text-center text-sm text-muted-foreground">
            No rates yet. Add today's rate to get started.
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider">Latest — {formatDate(latest.rateDate)}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Gold 24K", val: latest.rate24kPerGram, prev: prev?.rate24kPerGram ?? latest.rate24kPerGram },
                  { label: "Gold 22K", val: latest.rate22kPerGram, prev: prev?.rate22kPerGram ?? latest.rate22kPerGram },
                  { label: "Gold 18K", val: latest.rate18kPerGram, prev: prev?.rate18kPerGram ?? latest.rate18kPerGram },
                  { label: "Silver", val: latest.silverRatePerGram, prev: prev?.silverRatePerGram ?? latest.silverRatePerGram },
                ].map((r) => (
                  <div key={r.label}>
                    <p className="text-xs text-muted-foreground">{r.label}</p>
                    <p className="text-xl font-heading">
                      {formatCurrency(r.val)}
                      <span className="text-xs font-body text-muted-foreground">/g</span>
                    </p>
                    <p className={`text-xs ${r.val >= r.prev ? "text-success" : "text-destructive"}`}>
                      {diff(r.val, r.prev)} from previous
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {chartData.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-heading">Rate Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(35 20% 88%)" />
                      <XAxis dataKey="date" fontSize={10} tick={{ fill: "hsl(30 8% 50%)" }} />
                      <YAxis fontSize={10} tick={{ fill: "hsl(30 8% 50%)" }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="24K" stroke="hsl(25 80% 50%)" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="22K" stroke="hsl(38 70% 45%)" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="18K" stroke="hsl(45 50% 55%)" strokeWidth={1.5} dot={false} />
                      <Line type="monotone" dataKey="Silver" stroke="hsl(0 0% 55%)" strokeWidth={1.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-heading">All Rates</CardTitle>
            </CardHeader>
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
                      <th className="text-right py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rates
                      .slice()
                      .reverse()
                      .map((r) => {
                        const raw = (ratesRaw as GoldRateOut[]).find((x) => x.id === r.id)!;
                        return (
                          <tr key={r.id} className="border-b last:border-0">
                            <td className="py-2">{formatDate(r.rateDate)}</td>
                            <td className="text-right">{formatCurrency(r.rate24kPerGram)}</td>
                            <td className="text-right">{formatCurrency(r.rate22kPerGram)}</td>
                            <td className="text-right">{formatCurrency(r.rate18kPerGram)}</td>
                            <td className="text-right">{formatCurrency(r.silverRatePerGram)}</td>
                            <td className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button size="sm" variant="ghost" onClick={() => setEditing(raw)}>
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    if (confirm(`Delete rate for ${formatDate(r.rateDate)}?`)) deleteMutation.mutate(r.id);
                                  }}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading">Edit Rate {editing ? formatDate(editing.rate_date) : ""}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Gold 24K</Label>
                  <Input
                    type="number"
                    value={editing.gold_24k}
                    onChange={(e) => setEditing({ ...editing, gold_24k: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label>Gold 22K</Label>
                  <Input
                    type="number"
                    value={editing.gold_22k}
                    onChange={(e) => setEditing({ ...editing, gold_22k: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label>Gold 18K</Label>
                  <Input
                    type="number"
                    value={editing.gold_18k}
                    onChange={(e) => setEditing({ ...editing, gold_18k: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label>Silver</Label>
                  <Input
                    type="number"
                    value={editing.silver}
                    onChange={(e) => setEditing({ ...editing, silver: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
