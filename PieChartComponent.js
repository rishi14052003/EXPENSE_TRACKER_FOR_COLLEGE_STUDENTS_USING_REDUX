import React from 'react';
import { PieChart, Pie, Tooltip, Cell, ResponsiveContainer, Legend } from 'recharts';

const PieChartComponent = ({ income, expenses, savings }) => {
  const data = [
    { name: 'Income', value: income, color: '#4a7bd1' },
    { name: 'Expenses', value: expenses, color: 'A5BDE8' },
    { name: 'Savings', value: savings, color: '#4ad18a' }
  ];

  return (
    <ResponsiveContainer width="100%" height={500}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          outerRadius={120}
          innerRadius={60}
          labelLine={false}
          isAnimationActive={false}
          label
        >
          {data.map((entry, index) => (
            <Cell key={index} fill={entry.color} />
          ))}
        </Pie>
        <Legend />
        <Tooltip
          content={({ payload }) => {
            if (payload && payload.length > 0) {
              const { name, value } = payload[0];
              return (
                <div style={{ padding: '10px', backgroundColor: '#fff', border: '1px solid #ccc' }}>
                  <strong>{name}</strong>
                  <p>Amount: ${value.toFixed(2)}</p>
                </div>
              );
            }
            return null;
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default PieChartComponent;