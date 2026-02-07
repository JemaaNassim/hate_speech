import React, { useState } from "react";
import { useStatsStore } from "../../store/statsStore";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { BarChart3, TrendingUp } from "lucide-react";

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border-2 border-blue-200 rounded-2xl shadow-2xl backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">{payload[0].payload.icon}</span>
          <p className="text-sm font-bold text-gray-900">
            {payload[0].payload.name}
          </p>
        </div>
        <p className="text-lg font-bold text-blue-600">{payload[0].value} détections</p>
        <p className="text-xs text-gray-500 mt-1">
          {payload[0].payload.percentage}% du total
        </p>
      </div>
    );
  }
  return null;
};

const platformData = {
  Facebook: { color: "#1877F2", icon: "🔵" },
  Instagram: { color: "#E4405F", icon: "📸" },
  "Twitter/X": { color: "#1DA1F2", icon: "🐦" },
  TikTok: { color: "#000000", icon: "🎵" },
  Messenger: { color: "#0084FF", icon: "💬" },
  YouTube: { color: "#FF0000", icon: "🔴" },
  Autres: { color: "#6B7280", icon: "🌐" },
};

const PlatformsChart = () => {
  const { stats } = useStatsStore();
  const [hoveredBar, setHoveredBar] = useState(null);

  const hasData = stats.topPlatforms && stats.topPlatforms.length > 0;

  const getColor = (name) => platformData[name]?.color || "#8b5cf6";
  const getIcon = (name) => platformData[name]?.icon || "🌐";

  // Add icons to data
  const dataWithIcons = hasData
    ? stats.topPlatforms.map((item) => ({
        ...item,
        icon: getIcon(item.name),
      }))
    : [];

  const total = hasData
    ? stats.topPlatforms.reduce((sum, item) => sum + item.count, 0)
    : 0;

  return (
    <div className="p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Top plateformes</h3>
            <p className="text-xs text-gray-500">Réseaux sociaux actifs</p>
          </div>
        </div>
        {hasData && (
          <div className="flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-xl">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-700">
              {total} total
            </span>
          </div>
        )}
      </div>

      {hasData ? (
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dataWithIcons}
              margin={{ top: 10, right: 10, left: -10, bottom: 20 }}
              onMouseMove={(state) => {
                if (state.isTooltipActive) {
                  setHoveredBar(state.activeTooltipIndex);
                } else {
                  setHoveredBar(null);
                }
              }}
              onMouseLeave={() => setHoveredBar(null)}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e5e7eb"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={({ x, y, payload }) => (
                  <g transform={`translate(${x},${y})`}>
                    <text
                      x={0}
                      y={0}
                      dy={16}
                      textAnchor="middle"
                      fill="#6b7280"
                      fontSize={12}
                      fontWeight={500}
                    >
                      {payload.value}
                    </text>
                  </g>
                )}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#6b7280", fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(59, 130, 246, 0.1)", radius: 8 }}
              />
              <Bar
                dataKey="count"
                radius={[12, 12, 0, 0]}
                maxBarSize={60}
                animationBegin={0}
                animationDuration={800}
              >
                {dataWithIcons.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={getColor(entry.name)}
                    opacity={hoveredBar === null || hoveredBar === index ? 1 : 0.5}
                    className="transition-opacity duration-200"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <BarChart3 className="w-12 h-12 text-blue-400" />
            </div>
            <p className="text-base font-semibold text-gray-600 mb-2">
              Aucune donnée disponible
            </p>
            <p className="text-sm text-gray-400">
              Utilisez l'extension sur les réseaux sociaux
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlatformsChart;
