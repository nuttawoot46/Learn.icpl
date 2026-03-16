import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface TrendData {
  month: string;
  completion: number;
}

interface DonutData {
  name: string;
  value: number;
  color: string;
}

export function CompletionTrendChart({ data }: { data: TrendData[] }) {
  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h4 className="font-bold text-slate-800">แนวโน้มความสำเร็จรายเดือน</h4>
      </div>
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} />
            <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                fontSize: "12px",
              }}
              formatter={(value) => [`${value}%`, "ความสำเร็จ"]}
            />
            <Line
              type="monotone"
              dataKey="completion"
              stroke="#004F9F"
              strokeWidth={3}
              dot={{ fill: "#004F9F", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "#004F9F" }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-[260px] text-sm text-slate-400">
          ยังไม่มีข้อมูล
        </div>
      )}
    </div>
  );
}

export function StatusDonutChart({ data }: { data: DonutData[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h4 className="font-bold text-slate-800">สัดส่วนสถานะการฝึกอบรม</h4>
      </div>
      {total > 0 ? (
        <>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #e2e8f0",
                  fontSize: "12px",
                }}
                formatter={(value) => [value, "คน"]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-2">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs font-medium text-slate-600">
                  {item.name} ({item.value})
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-[260px] text-sm text-slate-400">
          ยังไม่มีข้อมูล
        </div>
      )}
    </div>
  );
}
