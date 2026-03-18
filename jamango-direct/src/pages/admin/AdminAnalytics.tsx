import { useState, useEffect, useCallback } from "react";
import { RefreshCw, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import client from "@/api/client";

interface WeeklyOrder {
  _id: string; // date string YYYY-MM-DD
  orders: number;
  revenue: number;
}

interface ProductBreakdown {
  _id: string;
  count: number;
  revenue: number;
}

interface AnalyticsData {
  stats: {
    totalOrders: number;
    totalRevenue: number;
    avgOrderValue: number;
    todayOrders: number;
    todayRevenue: number;
  };
  weeklyOrders: WeeklyOrder[];
  productBreakdown: ProductBreakdown[];
}

const COLORS = [
  "hsl(43, 96%, 56%)",
  "hsl(38, 80%, 42%)",
  "hsl(25, 80%, 55%)",
  "hsl(15, 70%, 50%)",
  "hsl(55, 80%, 50%)",
];

const getTodayStr = () => new Date().toISOString().split("T")[0];
const getStartOf7DaysStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().split("T")[0];
};

const AdminAnalytics = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filterMode, setFilterMode] = useState<"7days" | "custom">("7days");
  
  // Custom range input state
  const [tempStart, setTempStart] = useState("");
  const [tempEnd, setTempEnd] = useState("");

  // Active dates sent to backend
  const [activeStart, setActiveStart] = useState(getStartOf7DaysStr());
  const [activeEnd, setActiveEnd] = useState(getTodayStr());

  const fetchData = useCallback(async (start: string, end: string) => {
    setLoading(true);
    setError("");
    try {
      const { data: res } = await client.get(`/analytics/stats?startDate=${start}&endDate=${end}`);
      setData(res);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(activeStart, activeEnd);
  }, [fetchData, activeStart, activeEnd]);

  const handleApplyCustom = () => {
    if (!tempStart || !tempEnd) {
        setError("Please select both From and To dates for the custom range.");
        return;
    }
    if (new Date(tempStart) > new Date(tempEnd)) {
        setError("From Date cannot be greater than To Date.");
        return;
    }
    setError("");
    setActiveStart(tempStart);
    setActiveEnd(tempEnd);
  };

  const setPreset7Days = () => {
      setFilterMode("7days");
      setError("");
      setActiveStart(getStartOf7DaysStr());
      setActiveEnd(getTodayStr());
  };

  // Format weekly data for chart
  const chartData = data?.weeklyOrders.map((d) => ({
    day: new Date(d._id).toLocaleDateString("en-IN", { day: '2-digit', month: 'short' }),
    orders: d.orders,
    revenue: d.revenue,
  })) ?? [];

  // Product breakdown for pie chart
  const totalItems = data?.productBreakdown.reduce((s, p) => s + p.count, 0) || 1;
  const pieData = data?.productBreakdown.slice(0, 5).map((p, i) => ({
    name: p._id,
    value: Math.round((p.count / totalItems) * 100),
    revenue: p.revenue,
    color: COLORS[i % COLORS.length],
  })) ?? [];

  const tooltipStyle = {
    fontFamily: "var(--font-body)",
    fontSize: "0.875rem",
    borderRadius: "0.75rem",
    border: "1px solid hsl(40, 20%, 88%)",
  };

  const periodLabel = filterMode === "7days" 
        ? "Last 7 Days" 
        : `Custom: ${new Date(activeStart).toLocaleDateString("en-IN")} - ${new Date(activeEnd).toLocaleDateString("en-IN")}`;

  return (
    <div>
      <div className="mb-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-foreground">Analytics</h1>
          <p className="font-body text-muted-foreground mt-1">
            Real data from your store
          </p>
        </div>
        
        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3 bg-secondary/30 p-2 rounded-xl border border-border/50">
           <div className="flex items-center gap-1 bg-background rounded-lg p-1 border shadow-sm">
              <button 
                  onClick={setPreset7Days}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${filterMode === "7days" ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:bg-muted"}`}
              >
                  Past 7 Days
              </button>
              <button 
                  onClick={() => {
                      setFilterMode("custom");
                      setTempStart(activeStart);
                      setTempEnd(activeEnd);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${filterMode === "custom" ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:bg-muted"}`}
              >
                  Custom Range
              </button>
           </div>

           {filterMode === "custom" && (
              <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4">
                  <Input 
                      type="date" 
                      value={tempStart} 
                      onChange={(e) => setTempStart(e.target.value)}
                      max={tempEnd || getTodayStr()}
                      className="h-8 text-xs w-[130px] bg-background"
                  />
                  <span className="text-muted-foreground text-xs font-medium">to</span>
                  <Input 
                      type="date" 
                      value={tempEnd} 
                      onChange={(e) => setTempEnd(e.target.value)}
                      min={tempStart}
                      max={getTodayStr()}
                      className="h-8 text-xs w-[130px] bg-background"
                  />
                  <Button size="sm" onClick={handleApplyCustom} className="h-8 text-xs px-3">
                     Apply
                  </Button>
              </div>
           )}

          <Button variant="outline" size="sm" onClick={() => fetchData(activeStart, activeEnd)} disabled={loading} className="flex items-center gap-2 h-8 ml-auto xl:ml-2">
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 font-body text-sm flex items-center gap-2">
           <Filter className="h-4 w-4" />
           {error}
        </div>
      )}

      {loading && (
        <div className="p-16 text-center font-body text-muted-foreground animate-pulse">Loading analytics...</div>
      )}

      {!loading && data && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Daily Orders Bar Chart */}
          <div className="bg-card rounded-xl border border-border p-6 flex flex-col">
            <h3 className="font-display text-lg font-semibold text-foreground mb-1">Orders — {periodLabel}</h3>
            <p className="font-body text-sm text-muted-foreground mb-6">Daily order count</p>
            {chartData.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground font-body text-sm py-12">
                No orders found for the selected date range.
              </div>
            ) : (
              <div className="h-64 mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} className="font-body text-xs" />
                    <YAxis axisLine={false} tickLine={false} className="font-body text-xs" allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="orders" fill="hsl(43, 96%, 56%)" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Product Breakdown Pie */}
          <div className="bg-card rounded-xl border border-border p-6 flex flex-col">
            <h3 className="font-display text-lg font-semibold text-foreground mb-1">Product Breakdown</h3>
            <p className="font-body text-sm text-muted-foreground mb-6">% of total items ordered</p>
            {pieData.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground font-body text-sm py-12">
                No order data for the selected date range.
              </div>
            ) : (
              <>
                <div className="h-48 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" stroke="none">
                        {pieData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} formatter={(val) => `${val}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-2 mt-4">
                  {pieData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="font-body text-sm text-muted-foreground truncate max-w-[180px] sm:max-w-xs">{item.name}</span>
                      </div>
                      <span className="font-body text-sm font-medium text-foreground">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Revenue Summary */}
          <div className="bg-card rounded-xl border border-border p-6 flex flex-col">
            <h3 className="font-display text-lg font-semibold text-foreground mb-1">Revenue Summary</h3>
            <p className="font-body text-sm text-muted-foreground mb-6">{periodLabel}</p>
            <div className="space-y-4 my-auto">
              {[
                { label: "Revenue (Selected Period)", value: `₹${data.stats.todayRevenue.toLocaleString("en-IN")}` },
                { label: "Orders (Selected Period)", value: String(data.stats.todayOrders) },
                { label: "Average Order Value", value: `₹${data.stats.avgOrderValue.toLocaleString("en-IN")}` },
                { label: "Total Revenue (All Time)", value: `₹${data.stats.totalRevenue.toLocaleString("en-IN")}`, muted: true },
                { label: "Total Orders (All Time)", value: String(data.stats.totalOrders), muted: true },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                  <span className={`font-body text-sm ${item.muted ? "text-muted-foreground/60" : "text-muted-foreground font-medium"}`}>{item.label}</span>
                  <span className={`font-display font-semibold ${item.muted ? "text-foreground/60 text-base" : "text-foreground text-lg"}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Revenue Bar Chart */}
          <div className="bg-card rounded-xl border border-border p-6 flex flex-col">
            <h3 className="font-display text-lg font-semibold text-foreground mb-1">Revenue — {periodLabel}</h3>
            <p className="font-body text-sm text-muted-foreground mb-6">Daily revenue (₹)</p>
            {chartData.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-muted-foreground font-body text-sm py-12">
                No revenue data for the selected date range.
              </div>
            ) : (
              <div className="h-64 mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} className="font-body text-xs" />
                    <YAxis axisLine={false} tickLine={false} className="font-body text-xs" tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v}`} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => [`₹${val.toLocaleString("en-IN")}`, "Revenue"]} />
                    <Bar dataKey="revenue" fill="hsl(38, 80%, 42%)" radius={[4, 4, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {!loading && !data && !error && (
        <div className="p-16 text-center font-body text-muted-foreground">No data available yet.</div>
      )}
    </div>
  );
};

export default AdminAnalytics;
