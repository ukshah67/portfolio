import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { usePortfolio } from '../context/PortfolioContext';

const PortfolioChart: React.FC = () => {
    const { totalCost, totalValue } = usePortfolio();

    const data = [
        {
            name: 'Portfolio',
            Invested: totalCost,
            Current: totalValue,
        },
    ];

    return (
        <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col h-[360px] sm:h-[420px] lg:h-full lg:min-h-[420px]">
            <h2 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 flex-shrink-0">Investment Overview</h2>
            <div className="flex-1 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{
                            top: 12,
                            right: 16,
                            left: 4,
                            bottom: 8,
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#64748B', fontSize: 12 }} width={64} />
                        <Tooltip
                            formatter={(value: number | undefined) => [`₹${(value || 0).toFixed(2)}`, '']}
                            cursor={{ fill: 'transparent' }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '12px' }} />
                        <Bar dataKey="Invested" fill="#cbd5e1" name="Invested Amount" radius={[4, 4, 0, 0]} maxBarSize={80} />
                        <Bar dataKey="Current" fill={totalValue >= totalCost ? '#10b981' : '#ef4444'} name="Current Value" radius={[4, 4, 0, 0]} maxBarSize={80} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default PortfolioChart;
