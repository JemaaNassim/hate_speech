import React, { useState, useMemo } from "react";
import { useStatsStore } from "../../store/statsStore";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Sector,
} from "recharts";
import { PieChart as PieChartIcon, Sparkles } from "lucide-react";

// Main categories with their mappings
const CATEGORY_MAPPINGS = {
  Racisme: [
    "racism", "racisme", "racist", "racial", 
    "anti-semitism", "antisemitism", "xenophobia", "xenophobe",
    "discrimination", "ethnic"
  ],
  Sexisme: [
    "sexism", "sexisme", "sexist", "misogyny", "misogynist",
    "gender", "feminist", "women"
  ],
  Religieux: [
    "religious", "religieux", "religion", "islamophobia", "islamophobe",
    "christian", "muslim", "jewish", "faith"
  ],
  "LGBTQ+": [
    "lgbtq", "lgbt", "homophobia", "homophobe", "transphobia",
    "gay", "lesbian", "trans", "queer", "sexual orientation"
  ],
  Autres: [
    "other", "autres", "offensive", "offensive_language", "insulting", "insult",
    "profanity", "abusive", "hate_speech", "hate speech", "hateful",
    "harmful stereotypes", "harmful_stereotypes", "toxic", "harassment",
    "bullying", "threat", "violence", "respectful hate"
  ]
};

// Vibrant colors
const COLORS = {
  Racisme: "#dc2626",
  Sexisme: "#ea580c",
  Religieux: "#7c3aed",
  "LGBTQ+": "#db2777",
  Autres: "#64748b",
};

// Group raw data into 5 main categories
const groupByCategory = (rawData) => {
  const grouped = {
    Racisme: 0,
    Sexisme: 0,
    Religieux: 0,
    "LGBTQ+": 0,
    Autres: 0,
  };

  if (!rawData || !Array.isArray(rawData)) return [];

  rawData.forEach(item => {
    const name = (item.name || "").toLowerCase().trim();
    let matched = false;

    for (const [category, keywords] of Object.entries(CATEGORY_MAPPINGS)) {
      if (keywords.some(keyword => name.includes(keyword) || keyword.includes(name))) {
        grouped[category] += item.value || 0;
        matched = true;
        break;
      }
    }

    if (!matched) {
      grouped.Autres += item.value || 0;
    }
  });

  return Object.entries(grouped)
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({
      name,
      value,
      color: COLORS[name],
    }));
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const percentage = ((data.value / data.payload.total) * 100).toFixed(1);
    return (
      <div className="bg-white p-3 border-2 rounded-xl shadow-xl" 
           style={{ borderColor: data.payload.color }}>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.payload.color }} />
          <p className="text-sm font-bold text-gray-900">{data.name}</p>
        </div>
        <p className="text-2xl font-bold" style={{ color: data.payload.color }}>
          {data.value} <span className="text-sm text-gray-500">({percentage}%)</span>
        </p>
      </div>
    );
  }
  return null;
};

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 3}
        outerRadius={outerRadius + 12}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: "drop-shadow(0 6px 10px rgba(0, 0, 0, 0.25))" }}
      />
    </g>
  );
};

// Custom label on the pie slices
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name, value }) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  // Only show label if percentage > 8%
  if (percent < 0.08) return null;

  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      style={{ fontSize: "12px", fontWeight: "bold", textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}
    >
      {(percent * 100).toFixed(0)}%
    </text>
  );
};

const HateTypeChart = () => {
  const { stats } = useStatsStore();
  const [activeIndex, setActiveIndex] = useState(-1);

  const groupedData = useMemo(() => {
    return groupByCategory(stats.hateTypeDistribution);
  }, [stats.hateTypeDistribution]);

  const hasData = groupedData.length > 0;

  const total = hasData
    ? groupedData.reduce((sum, item) => sum + item.value, 0)
    : 0;

  const dataWithTotal = groupedData.map(item => ({
    ...item,
    total,
  }));

  const onPieEnter = (_, index) => setActiveIndex(index);
  const onPieLeave = () => setActiveIndex(-1);

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
            <PieChartIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Répartition par type</h3>
            <p className="text-xs text-gray-500">Distribution des détections</p>
          </div>
        </div>
        {hasData && (
          <div className="flex items-center gap-2 bg-gradient-to-r from-purple-50 to-pink-50 px-4 py-2 rounded-xl border border-purple-100">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-bold text-purple-700">{total} total</span>
          </div>
        )}
      </div>

      {hasData ? (
        <div className="flex-1 flex flex-col">
          {/* Large Donut Chart */}
          <div className="flex-1 relative min-h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  activeIndex={activeIndex >= 0 ? activeIndex : undefined}
                  activeShape={renderActiveShape}
                  data={dataWithTotal}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  innerRadius={70}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                  onMouseEnter={onPieEnter}
                  onMouseLeave={onPieLeave}
                  animationBegin={0}
                  animationDuration={800}
                  startAngle={90}
                  endAngle={-270}
                >
                  {dataWithTotal.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      stroke="white"
                      strokeWidth={3}
                      style={{ cursor: "pointer" }}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center Total */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center bg-white/80 backdrop-blur-sm rounded-full w-28 h-28 flex flex-col items-center justify-center shadow-inner">
                <p className="text-3xl font-bold text-gray-800">{total}</p>
                <p className="text-xs text-gray-500">détections</p>
              </div>
            </div>
          </div>

          {/* Compact Horizontal Legend */}
          <div className="flex flex-wrap justify-center gap-3 mt-4 pt-4 border-t border-gray-100">
            {dataWithTotal.map((entry, index) => (
              <div
                key={`legend-${index}`}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-lg cursor-pointer transition-all ${
                  activeIndex === index ? "bg-gray-100 scale-105" : "hover:bg-gray-50"
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(-1)}
              >
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-xs font-medium text-gray-700">{entry.name}</span>
                <span className="text-xs font-bold" style={{ color: entry.color }}>
                  {entry.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <PieChartIcon className="w-12 h-12 text-purple-400" />
            </div>
            <p className="text-base font-semibold text-gray-600 mb-2">Aucune donnée</p>
            <p className="text-sm text-gray-400">Utilisez l'extension pour détecter du contenu</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HateTypeChart;
