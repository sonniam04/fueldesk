import { API_URL } from "../../config";
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import DashboardDetail from './dashboardDetail';

const FUEL_LABELS = {
  gasohol95: 'Gasohol 95',
  gasohol91: 'Gasohol 91',
  gasoholE20: 'Gasohol E20',
  gasoholE85: 'Gasohol E85',
};
const VIEW_KEYS = { Today: 'today', Yesterday: 'yesterday', 'Last Week': 'lastWeek' };
const baht = (n) => `฿${Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

const ChartComponent = ({ title, data, setView }) => {
  const handleClick = () => {
    setView(title); // Set the view to the clicked chart's title
  };

  return (
    <div className="bg-white p-5 rounded-2xl shadow-md border border-gray-100 cursor-pointer hover:shadow-lg transition" onClick={handleClick}>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-lg font-bold text-gray-700">{title}</h2>
        <span className="text-xs text-blue-600">View details →</span>
      </div>
      <p className="text-3xl font-bold text-gray-900 mb-4">{baht(data.reduce((s, r) => s + r.sales, 0))}</p>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <XAxis dataKey="type" tick={{ fontSize: 12 }} interval={0} />
          <YAxis tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)} width={40} />
          <Tooltip formatter={(v) => baht(v)} />
          <Bar dataKey="sales" name="Sales" fill="#2563eb" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const SalesCharts = ({ data, setView }) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
    <ChartComponent title="Today" data={data.today} setView={setView} />
    <ChartComponent title="Yesterday" data={data.yesterday} setView={setView} />
    <ChartComponent title="Last Week" data={data.lastWeek} setView={setView} />
  </div>
);

const Dashboard = () => {
  const [data, setData] = useState({
    today: [],
    yesterday: [],
    lastWeek: [],
  });
  const [dataProp, setDataProp] = useState({});  // Fix the dataProp state
  const [view, setView] = useState(""); // To handle the view state

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`${API_URL}/apiFinance`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: 'include',
        });

        const result = await response.json();
        if (response.ok) {
          // รวมยอดขายตามชนิดน้ำมัน สำหรับกราฟ
          const byFuel = (rows = []) => Object.values(
            rows.reduce((acc, item) => {
              const type = FUEL_LABELS[item.typeFuel] ?? item.typeFuel;
              acc[type] = acc[type] ?? { type, sales: 0 };
              acc[type].sales += parseFloat(item.price);
              return acc;
            }, {})
          );
          const formattedData = {
            today: byFuel(result.today),
            yesterday: byFuel(result.yesterday),
            lastWeek: byFuel(result.lastWeek),
          };

          // รายการขายแต่ละรายการ สำหรับหน้ารายละเอียด
          const toRows = (rows = []) => rows.map(item => ({
            type: item.typeFuel,
            sales: parseFloat(item.price),
            fuelAmount: item.fuelAmount,
            PaymentMethod: item.paymentMethod
          }));
          const formattedData1 = {
            today: toRows(result.today),
            yesterday: toRows(result.yesterday),
            lastWeek: toRows(result.lastWeek),
          };

          setDataProp(formattedData1);
          setData(formattedData);
        } else {
          alert("Error: " + result.message);
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Error: " + error.message);
      }
    };

    fetchData();
  }, []);

  // Conditional rendering based on the `view` state
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-5">Sales Report</h1>
      {VIEW_KEYS[view] ? (
        <DashboardDetail dataProp={dataProp[VIEW_KEYS[view]]} data={data[VIEW_KEYS[view]]} />
      ) : (
        <SalesCharts data={data} setView={setView} />
      )}
    </div>
  );
};

export default Dashboard;
