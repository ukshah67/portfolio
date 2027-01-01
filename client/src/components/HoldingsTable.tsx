import React, { useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, RefreshCw, Edit2, X, Check, User } from 'lucide-react';
import { Holding } from '../types';

const HoldingsTable: React.FC = () => {
    const { holdings, removeHolding, editHolding, refreshPrices, loading, selectedOwner } = usePortfolio();
    const { user } = useAuth();

    // Edit state
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<{ qty: string, avgCost: string, purchaseDate: string, owner: string }>({
        qty: '', avgCost: '', purchaseDate: '', owner: ''
    });

    const uniqueOwners = Array.from(new Set(holdings.map(h => h.owner).filter(Boolean)));
    const hasMultipleOwners = uniqueOwners.length > 1;
    const ownerLabel = selectedOwner !== 'All'
        ? selectedOwner
        : uniqueOwners.length === 1
            ? uniqueOwners[0]
            : uniqueOwners.length > 1
                ? uniqueOwners.join(', ')
                : (user?.portfolioOwnerName || '');

    const startEditing = (holding: Holding) => {
        setEditingId(holding._id || null);
        setEditForm({
            qty: holding.qty.toString(),
            avgCost: holding.avgCost.toString(),
            purchaseDate: holding.purchaseDate ? holding.purchaseDate.split('T')[0] : new Date().toISOString().split('T')[0],
            owner: holding.owner
        });
    };

    const cancelEditing = () => {
        setEditingId(null);
    };

    const handleSave = async (id: string) => {
        if (!id) return;
        const success = await editHolding(id, Number(editForm.qty), Number(editForm.avgCost), editForm.purchaseDate, editForm.owner);
        if (success) {
            setEditingId(null);
        }
    };

    // Auto-refresh every 60 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            refreshPrices();
        }, 60000);
        return () => clearInterval(interval);
    }, [refreshPrices]);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h2 className="text-base sm:text-lg font-semibold text-slate-800 whitespace-nowrap">Your Holdings</h2>
                    {ownerLabel && (
                        <span
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 max-w-full truncate"
                            title={ownerLabel}
                        >
                            <User size={12} className="flex-shrink-0" />
                            <span className="truncate">{ownerLabel}</span>
                        </span>
                    )}
                </div>
                <button
                    onClick={() => refreshPrices()}
                    disabled={loading}
                    className="text-slate-500 hover:text-blue-600 transition-colors p-1.5 rounded-full hover:bg-slate-50 flex-shrink-0"
                    title="Refresh Prices"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {/* Desktop & Tablet Table View (Hidden on Mobile) */}
            <div className="hidden md:block">
                <table className="w-full text-left text-[13px] border-collapse">
                    <thead className="bg-slate-50 text-slate-600 font-semibold text-xs border-b border-slate-100">
                        <tr>
                            <th className="px-3 py-2.5">Symbol</th>
                            <th className="px-2 py-2.5 whitespace-nowrap">Date</th>
                            <th className="px-2 py-2.5 text-right whitespace-nowrap">Qty</th>
                            <th className="px-2 py-2.5 text-right whitespace-nowrap">Buy Price</th>
                            <th className="px-2 py-2.5 text-right whitespace-nowrap">LTP</th>
                            <th className="px-2 py-2.5 text-right whitespace-nowrap">Curr. Value</th>
                            <th className="px-2 py-2.5 text-right whitespace-nowrap">P/L</th>
                            <th className="px-3 py-2.5 text-right whitespace-nowrap">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {holdings.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                                    No holdings found. Add some to get started!
                                </td>
                            </tr>
                        ) : (
                            holdings.map((holding, index) => {
                                const currentValue = holding.qty * holding.currentPrice;
                                const investment = holding.qty * holding.avgCost;
                                const pl = currentValue - investment;
                                const plPercent = investment > 0 ? (pl / investment) * 100 : 0;
                                const isProfit = pl >= 0;

                                const isEditing = editingId === holding._id;

                                return (
                                    <tr key={holding._id || `${holding.ticker}-${index}`} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-3 py-2.5 min-w-0">
                                            <div>
                                                <p className="font-semibold text-slate-800 leading-tight">{holding.ticker}</p>
                                                <p className="text-[11px] text-slate-500 truncate max-w-[130px] lg:max-w-[170px] leading-tight mt-0.5">{holding.name}</p>
                                                {isEditing ? (
                                                    <input
                                                        type="text"
                                                        value={editForm.owner}
                                                        onChange={e => setEditForm({ ...editForm, owner: e.target.value })}
                                                        placeholder="Owner"
                                                        className="mt-1 w-full max-w-[140px] px-1.5 py-0.5 border border-slate-300 rounded text-xs"
                                                    />
                                                ) : hasMultipleOwners && (
                                                    <span className="inline-block mt-0.5 text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                                                        {holding.owner}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-2 py-2.5 text-slate-600 text-xs whitespace-nowrap tabular-nums">
                                            {isEditing ? (
                                                <input type="date" value={editForm.purchaseDate} onChange={e => setEditForm({ ...editForm, purchaseDate: e.target.value })} className="w-[125px] px-1.5 py-1 border border-slate-300 rounded text-xs" />
                                            ) : holding.purchaseDate ? new Date(holding.purchaseDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-'}
                                        </td>
                                        <td className="px-2 py-2.5 text-right font-medium text-slate-700 whitespace-nowrap tabular-nums">
                                            {isEditing ? (
                                                <input type="number" min="1" value={editForm.qty} onChange={e => setEditForm({ ...editForm, qty: e.target.value })} className="w-14 px-1.5 py-1 border border-slate-300 rounded text-xs text-right" />
                                            ) : holding.qty}
                                        </td>
                                        <td className="px-2 py-2.5 text-right text-slate-600 whitespace-nowrap tabular-nums">
                                            {isEditing ? (
                                                <input type="number" min="0" step="0.01" value={editForm.avgCost} onChange={e => setEditForm({ ...editForm, avgCost: e.target.value })} className="w-20 px-1.5 py-1 border border-slate-300 rounded text-xs text-right" />
                                            ) : `₹${holding.avgCost.toFixed(2)}`}
                                        </td>
                                        <td className="px-2 py-2.5 text-right font-medium text-slate-800 whitespace-nowrap tabular-nums">₹{holding.currentPrice.toFixed(2)}</td>
                                        <td className="px-2 py-2.5 text-right font-medium text-slate-800 whitespace-nowrap tabular-nums">₹{currentValue.toFixed(2)}</td>
                                        <td className="px-2 py-2.5 text-right whitespace-nowrap tabular-nums">
                                            <div className={`font-semibold leading-tight ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                                                {isProfit ? '+' : ''}{pl.toFixed(2)}
                                            </div>
                                            <div className={`text-[11px] leading-tight ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                                                ({plPercent.toFixed(2)}%)
                                            </div>
                                        </td>
                                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                                            {isEditing ? (
                                                <div className="flex items-center justify-end gap-1">
                                                    <button onClick={() => holding._id && handleSave(holding._id)} className="text-green-600 hover:bg-green-50 p-1 rounded-lg transition-colors" title="Save">
                                                        <Check size={16} />
                                                    </button>
                                                    <button onClick={cancelEditing} className="text-slate-400 hover:bg-slate-100 p-1 rounded-lg transition-colors" title="Cancel">
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-end gap-1">
                                                    <button onClick={() => startEditing(holding)} className="text-blue-500 hover:bg-blue-50 p-1 rounded-lg transition-colors" title="Edit">
                                                        <Edit2 size={15} />
                                                    </button>
                                                    <button onClick={() => holding._id && removeHolding(holding._id)} className="text-red-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards View (Hidden on Tablet & Desktop) */}
            <div className="md:hidden flex flex-col divide-y divide-slate-100">
                {holdings.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 text-sm">
                        No holdings found. Add some to get started!
                    </div>
                ) : (
                    holdings.map((holding, index) => {
                        const currentValue = holding.qty * holding.currentPrice;
                        const investment = holding.qty * holding.avgCost;
                        const pl = currentValue - investment;
                        const plPercent = investment > 0 ? (pl / investment) * 100 : 0;
                        const isProfit = pl >= 0;

                        const isEditing = editingId === holding._id;

                        if (isEditing) {
                            return (
                                <div key={holding._id || `${holding.ticker}-${index}`} className="p-3.5 bg-white border-l-4 border-blue-500">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="font-bold text-slate-800 text-base">{holding.ticker} <span className="text-xs font-normal text-slate-500">(Editing)</span></h3>
                                        </div>
                                    </div>

                                    <div className="space-y-2.5 mb-3">
                                        <div>
                                            <label className="text-xs text-slate-500 block mb-1">Owner</label>
                                            <input type="text" value={editForm.owner} onChange={e => setEditForm({ ...editForm, owner: e.target.value })} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                                        </div>
                                        <div className="flex gap-2.5">
                                            <div className="flex-1">
                                                <label className="text-xs text-slate-500 block mb-1">Quantity</label>
                                                <input type="number" min="1" value={editForm.qty} onChange={e => setEditForm({ ...editForm, qty: e.target.value })} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-xs text-slate-500 block mb-1">Buy Price</label>
                                                <input type="number" min="0" step="0.01" value={editForm.avgCost} onChange={e => setEditForm({ ...editForm, avgCost: e.target.value })} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-slate-500 block mb-1">Date</label>
                                            <input type="date" value={editForm.purchaseDate} onChange={e => setEditForm({ ...editForm, purchaseDate: e.target.value })} className="w-full px-3 py-1.5 border rounded-lg text-sm" />
                                        </div>
                                    </div>

                                    <div className="flex gap-2 pt-1">
                                        <button onClick={() => holding._id && handleSave(holding._id)} className="flex-1 bg-blue-600 text-white py-1.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition flex justify-center items-center">
                                            <Check size={15} className="mr-1" /> Save
                                        </button>
                                        <button onClick={cancelEditing} className="flex-1 bg-slate-100 text-slate-700 py-1.5 rounded-lg text-sm font-medium hover:bg-slate-200 transition flex justify-center items-center">
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            );
                        }

                        return (
                            <div key={holding._id || `${holding.ticker}-${index}`} className="p-3.5 bg-white">
                                <div className="flex justify-between items-start gap-2 mb-1.5">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h3 className="font-bold text-slate-800 text-base leading-tight">{holding.ticker}</h3>
                                            {hasMultipleOwners && (
                                                <span className="text-[11px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-medium">
                                                    {holding.owner}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-500 leading-tight truncate mt-0.5">{holding.name}</p>
                                    </div>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        <button
                                            onClick={() => startEditing(holding)}
                                            className="text-blue-500 hover:text-blue-600 transition-colors p-1"
                                            title="Edit"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => holding._id && removeHolding(holding._id)}
                                            className="text-slate-400 hover:text-red-600 transition-colors p-1"
                                            title="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center text-xs text-slate-500 mb-2 tabular-nums">
                                    <span>
                                        {holding.qty} shares @ ₹{holding.avgCost.toFixed(2)}
                                        {holding.purchaseDate && ` · ${new Date(holding.purchaseDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}`}
                                    </span>
                                    <span className="font-semibold text-slate-800 whitespace-nowrap ml-2">
                                        LTP: ₹{holding.currentPrice.toFixed(2)}
                                    </span>
                                </div>

                                <div className="bg-slate-50 px-3 py-2 rounded-lg flex justify-between items-center tabular-nums">
                                    <div>
                                        <p className="text-[11px] text-slate-500 leading-tight">Current Value</p>
                                        <p className="font-semibold text-slate-800 text-sm">₹{currentValue.toFixed(2)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[11px] text-slate-500 leading-tight">Total P/L</p>
                                        <p className={`font-semibold text-sm ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                                            {isProfit ? '+' : ''}{pl.toFixed(2)} ({plPercent.toFixed(2)}%)
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default HoldingsTable;
