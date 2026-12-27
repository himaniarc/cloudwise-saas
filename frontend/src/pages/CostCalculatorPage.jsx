import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, HardDrive, Layers, Network, Printer } from "lucide-react";
import { useCloudWise } from "../context/CloudWiseContext";
import { formatINR } from "../utils/formatters";
import {
  Badge,
  Button,
  Card,
  PageHeader,
  StatCard,
} from "../components/common/UI";

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20";

export default function CostCalculatorPage() {
  const { estimate, workload, updateWorkload, runEstimate, estimateLoading } =
    useCloudWise();

  if (!estimate || !workload) return null;

  const { costs } = estimate;

  const handleVmChange = async (vmSize) => {
    const next = { ...workload, vmSize };
    updateWorkload({ vmSize });
    await runEstimate(next);
  };

  const handleResourceChange = async (field, value) => {
    const safeVal = Math.max(0, Number(value) || 0);
    const next = { ...workload, [field]: safeVal };
    updateWorkload({ [field]: safeVal });
    await runEstimate(next);
  };

  const barData = costs.options.map((opt) => ({
    name: opt.name.replace("IaaS VM ", "VM "),
    Compute: Math.round(opt.compute),
    Storage: Math.round(opt.storage),
    Transfer: Math.round(opt.transfer),
  }));

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Cloud Cost Calculator"
        description="30-day (720-hour) comparison strictly using the fictional ABES Cloud rate card. Compute, storage, and transfer are separated."
        actions={
          <Button
            variant="secondary"
            size="sm"
            className="no-print"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Export PDF
          </Button>
        }
      />

      {/* Quick Resource Controls */}
      <Card className="no-print">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              IaaS VM Size
            </label>
            <select
              value={workload.vmSize}
              onChange={(e) => handleVmChange(e.target.value)}
              disabled={estimateLoading}
              className={inputClass}
            >
              <option value="small">Small (2 vCPU, 4 GB · ₹4/hr · 100 req/s)</option>
              <option value="medium">Medium (4 vCPU, 8 GB · ₹8/hr · 200 req/s)</option>
              <option value="large">Large (8 vCPU, 16 GB · ₹16/hr · 400 req/s)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Users (for SaaS @ ₹{costs.unitRates.saasPerUserMonth}/mo)
            </label>
            <input
              type="number"
              min="1"
              value={workload.users}
              onChange={(e) =>
                handleResourceChange("users", Math.max(1, Number(e.target.value)))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Storage GB (₹{costs.unitRates.storagePerGb}/GB-mo)
            </label>
            <input
              type="number"
              min="0"
              value={workload.storageGb}
              onChange={(e) => handleResourceChange("storageGb", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Data Transfer Out GB (₹{costs.unitRates.dataTransferOutPerGb}/GB)
            </label>
            <input
              type="number"
              min="0"
              value={workload.dataOutGb}
              onChange={(e) => handleResourceChange("dataOutGb", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </Card>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Cheapest Overall"
          value={formatINR(costs.cheapestOptionTotal)}
          subtext={costs.cheapestOptionName}
          accent="green"
          icon={Award}
        />
        <StatCard
          label="Shared Storage Cost"
          value={formatINR(costs.sharedResources.storageCost)}
          subtext={`${costs.sharedResources.storageGb} GB × ₹${costs.unitRates.storagePerGb}/GB-mo`}
          icon={HardDrive}
        />
        <StatCard
          label="Data Transfer Cost"
          value={formatINR(costs.sharedResources.transferCost)}
          subtext={`${costs.sharedResources.dataOutGb} GB × ₹${costs.unitRates.dataTransferOutPerGb}/GB`}
          icon={Network}
        />
        <StatCard
          label="Optimal Mixed Plan (Bonus)"
          value={formatINR(costs.mixedPlan.optimal.total)}
          subtext={`${costs.mixedPlan.optimal.reservedInstances} reserved + burst on-demand`}
          accent="blue"
          icon={Layers}
        />
      </div>

      {/* Cost Comparison Table */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="border-b border-slate-200/80 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Cost Breakdown (30 Days / 720 Hours)
          </h2>
          <p className="text-xs text-slate-500">
            Exact ABES Cloud pricing with compute, storage, and data transfer separated.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Option</th>
                <th className="px-5 py-3">Capacity / Basis</th>
                <th className="px-5 py-3 text-right">Compute</th>
                <th className="px-5 py-3 text-right">Storage</th>
                <th className="px-5 py-3 text-right">Transfer</th>
                <th className="px-5 py-3 text-right">Total / Month</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {costs.options.map((opt) => {
                const isBest = opt.id === costs.cheapestOptionId;
                return (
                  <tr
                    key={opt.id}
                    className={`transition-colors ${
                      isBest ? "bg-emerald-50/40" : "hover:bg-slate-50/80"
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2 font-medium text-slate-900">
                        {opt.name}
                        {isBest && <Badge variant="green">Cheapest</Badge>}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {opt.notes}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {opt.specs}
                    </td>
                    <td className="px-5 py-3.5 text-right font-medium text-slate-800 tabular-nums">
                      {formatINR(opt.compute)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-slate-600 tabular-nums">
                      {formatINR(opt.storage)}
                    </td>
                    <td className="px-5 py-3.5 text-right text-slate-600 tabular-nums">
                      {formatINR(opt.transfer)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                      {formatINR(opt.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Stacked Cost Chart */}
      <Card>
        <h2 className="text-base font-semibold text-slate-900">
          Cost Comparison Chart
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Visual comparison of compute, storage, and transfer components across all five models.
        </p>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              margin={{ top: 10, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#475569" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#475569" }}
                tickFormatter={(v) => `₹${v >= 1000 ? `${v / 1000}k` : v}`}
              />
              <Tooltip
                formatter={(value) => formatINR(value)}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />
              <Bar dataKey="Compute" stackId="a" fill="#2563EB" />
              <Bar dataKey="Storage" stackId="a" fill="#64748b" />
              <Bar
                dataKey="Transfer"
                stackId="a"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Bonus: Mixed Plan + Break-Even */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Mixed Plan Optimizer (Reserved + On-Demand)
            </h2>
            <Badge variant="blue">Bonus</Badge>
          </div>
          <p className="mb-4 text-xs text-slate-500">
            Evaluates every reserved base count (0 to peak) for{" "}
            {costs.mixedPlan.vmName} to find the cheapest combination automatically.
          </p>

          <div className="grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
            <div>
              <span className="text-xs text-slate-500">Optimal Reserved Base</span>
              <div className="text-lg font-semibold text-[#2563EB] tabular-nums">
                {costs.mixedPlan.optimal.reservedInstances} instance(s)
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Max On-Demand Burst</span>
              <div className="text-lg font-semibold text-slate-900 tabular-nums">
                {costs.mixedPlan.optimal.maxBurstInstances} instance(s)
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Savings vs All On-Demand</span>
              <div className="text-base font-semibold text-emerald-700 tabular-nums">
                {formatINR(costs.mixedPlan.savingsVsAllOnDemand)} / mo
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500">Savings vs All Reserved</span>
              <div className="text-base font-semibold text-emerald-700 tabular-nums">
                {formatINR(costs.mixedPlan.savingsVsAllReserved)} / mo
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2">Reserved</th>
                  <th className="py-2">Max Burst</th>
                  <th className="py-2 text-right">Reserved ₹</th>
                  <th className="py-2 text-right">Burst ₹</th>
                  <th className="py-2 text-right">Total / Mo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {costs.mixedPlan.candidates.slice(0, 8).map((c) => {
                  const isOpt =
                    c.reservedInstances ===
                    costs.mixedPlan.optimal.reservedInstances;
                  return (
                    <tr
                      key={c.reservedInstances}
                      className={isOpt ? "bg-emerald-50/70 font-semibold" : ""}
                    >
                      <td className="py-2">
                        {c.reservedInstances} {isOpt && "(Best)"}
                      </td>
                      <td className="py-2 tabular-nums">{c.maxBurstInstances}</td>
                      <td className="py-2 text-right tabular-nums">
                        {formatINR(c.reservedCompute)}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {formatINR(c.onDemandCompute)}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {formatINR(c.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              36-Month Break-Even Analysis
            </h2>
            <Badge variant="blue">Bonus</Badge>
          </div>
          <p className="mb-3 text-xs text-slate-600">
            {costs.breakEven.message}
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={costs.breakEven.series}
                margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10, fill: "#475569" }}
                  tickFormatter={(m) => (m % 6 === 0 ? `M${m}` : "")}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#475569" }}
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
                />
                <Tooltip
                  formatter={(v) => formatINR(v)}
                  labelFormatter={(m) => `Month ${m}`}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Line
                  type="monotone"
                  dataKey="onPremise"
                  name="On-Premise"
                  stroke="#e11d48"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="bestCloud"
                  name={costs.breakEven.comparedAgainst}
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="onDemandIaas"
                  name="On-Demand IaaS"
                  stroke="#2563EB"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
