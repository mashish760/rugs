import React from "react";
import { PieChart, Pie, Cell, Legend, Tooltip } from "recharts";

const data = [
  { name: "Published products", value: 60, color: "#57c4ae" }, // Green
  { name: "Total admin products", value: 40, color: "#f77cb4" }, // Pink
];

const CustomPieChart = () => {
  return (
    <div className="flex flex-col items-center">
      <PieChart width={300} height={300}>
        <Pie
          data={data}
          dataKey="value"
          cx="50%"
          cy="50%"
          innerRadius={80}
          outerRadius={100}
          fill="#8884d8"
          paddingAngle={5}
          isAnimationActive={true}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        {/* Tooltip for hover */}
        <Tooltip
          contentStyle={{ backgroundColor: "#ffffff", borderRadius: "5px" }}
          formatter={(value, name, props) => [`${value}%`, props.payload.name]}
        />
        <Legend
          verticalAlign="bottom"
          align="center"
          iconType="circle"
          formatter={(value, entry) => (
            <span style={{ color: entry.color, fontSize: "14px" }}>
              {value}
            </span>
          )}
        />
      </PieChart>
    </div>
  );
};

export default CustomPieChart;
