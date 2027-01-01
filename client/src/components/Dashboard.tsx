import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { TrendingUp, TrendingDown, DollarSign, PieChart } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { totalValue, totalCost, totalPL, todaysPL, lastUpdated, loading } = usePortfolio();
    const plPercentage = totalCost > 0 ? (totalPL / totalCost) * 100 : 0;
    const isProfit = totalPL >= 0;
    const isTodayProfit = todaysPL >= 0;

    return (
        <div className="mb-0">
            {lastUpdated && (
                <div className="flex justify-end items-center text-xs text-slate-500 mb-2">
                    <span>
                        Last updated: {new Date(lastUpdated).toLocaleString('en-GB', {
                            day: '2-digit', month: '2-digit', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                        })}
                    </span>
                    {loading && <span className="ml-2 text-blue-500 animate-pulse font-medium">(Syncing...)</span>}
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-5">
                <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                            <PieChart size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 font-medium">Total Investment</p>
                            <h3 className="text-2xl font-bold text-slate-800">₹{totalCost.toFixed(2)}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                            <DollarSign size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500 font-medium">Current Value</p>
                            <h3 className="text-2xl font-bold text-slate-800">₹{totalValue.toFixed(2)}</h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-lg ${isProfit ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                            {isProfit ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-slate-500 font-medium">Total P/L</p>
                            <h3 className={`text-2xl font-bold ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                                {isProfit ? '+' : ''}{totalPL.toFixed(2)} ({plPercentage.toFixed(2)}%)
                            </h3>
                            {/* Today's gain/loss subtext */}
                            <div className="mt-2 flex items-center space-x-1">
                                <span className="text-xs text-slate-500">Today:</span>
                                <span className={`text-sm font-semibold flex items-center ${isTodayProfit ? 'text-green-600' : 'text-red-600'}`}>
                                    {isTodayProfit ? <TrendingUp size={12} className="mr-1" /> : <TrendingDown size={12} className="mr-1" />}
                                    ₹{Math.abs(todaysPL).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
