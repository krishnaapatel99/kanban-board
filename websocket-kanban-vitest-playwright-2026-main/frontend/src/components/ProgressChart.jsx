import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { buildColumnCountsChartData, getCompletionPercentage } from "../chartHelpers";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const chartOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: { stepSize: 1 },
    },
  },
};

function ProgressChart({ tasks }) {
  const chartData = buildColumnCountsChartData(tasks);
  const completionPercentage = getCompletionPercentage(tasks);

  return (
    <div className="progress-chart bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3 w-full h-full flex flex-col backdrop-blur-md">
      <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
        <span className="text-base">📊</span>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</h3>
      </div>
      <p className="progress-chart__completion text-lg font-bold text-slate-100" data-testid="completion-percentage">
        {completionPercentage}% complete{" "}
        <span className="text-sm font-medium text-slate-400">
          ({tasks.length} task{tasks.length === 1 ? "" : "s"} total)
        </span>
      </p>
      <div className="progress-chart__canvas relative w-full overflow-hidden flex-grow flex items-center">
        <Bar data={chartData} options={chartOptions} />
      </div>
    </div>
  );
}

export default ProgressChart;
