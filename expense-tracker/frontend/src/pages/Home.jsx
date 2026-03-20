import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { plaidAPI, transactionsAPI } from '../services/api';
import BankConnect from '../components/BankConnect';
import TransactionList from '../components/TransactionList';
import './Home.css';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

function HomePage() {
  const [summary, setSummary] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [summaryRes, accountsRes] = await Promise.all([
        transactionsAPI.getDashboardSummary(),
        plaidAPI.getAccounts(),
      ]);

      setSummary(summaryRes.data.summary);
      setAccounts(accountsRes.data.accounts);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBankConnected = () => {
    fetchData();
  };

  const handleSyncTransactions = async () => {
    setSyncing(true);
    try {
      const response = await plaidAPI.syncTransactions();
      toast.success(`${response.data.transactionsSynced} transactions synced!`);
      fetchData();
    } catch (error) {
      toast.error('Failed to sync transactions');
      console.error('Error:', error);
    } finally {
      setSyncing(false);
    }
  };

  const handleAccountDisconnected = () => {
    fetchData();
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading your financial data...</p>
      </div>
    );
  }

  return (
    <div className="home">
      <div className="home-header">
        <div>
          <h1>Dashboard</h1>
          <p>Manage and visualize your finances</p>
        </div>
        <button
          onClick={handleSyncTransactions}
          className="btn btn-secondary"
          disabled={syncing || accounts.length === 0}
        >
          {syncing ? 'Syncing...' : '🔄 Sync Transactions'}
        </button>
      </div>

      {accounts.length === 0 ? (
        <div className="card">
          <BankConnect onConnected={handleBankConnected} />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-4">
            <SummaryCard
              title="Total Balance"
              value={`$${summary?.totalBalance?.toFixed(2) || '0.00'}`}
              icon="💰"
              color="#2563eb"
            />
            <SummaryCard
              title="Total Income"
              value={`$${summary?.totalIncome?.toFixed(2) || '0.00'}`}
              icon="📈"
              color="#10b981"
            />
            <SummaryCard
              title="Total Expenses"
              value={`$${summary?.totalExpenses?.toFixed(2) || '0.00'}`}
              icon="📉"
              color="#ef4444"
            />
            <SummaryCard
              title="Connected Accounts"
              value={accounts.length}
              icon="🏦"
              color="#f59e0b"
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-2">
            {/* Category Breakdown */}
            <div className="card">
              <div className="card-header">
                <h2>Spending by Category</h2>
              </div>
              {summary?.byCategory && summary.byCategory.length > 0 ? (
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={summary.byCategory.map((item) => ({
                          name: item.category,
                          value: parseFloat(item.total),
                        }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) =>
                          `${name} ($${value.toFixed(0)})`
                        }
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {summary.byCategory.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-muted text-center">No spending data yet</p>
              )}
            </div>

            {/* Bank Accounts */}
            <div className="card">
              <div className="card-header">
                <h2>Connected Accounts</h2>
                <button
                  onClick={() => {
                    const dialog = document.querySelector('.bank-connect-modal');
                    if(dialog) dialog.style.display = 'block';
                  }}
                  className="btn btn-primary btn-small"
                >
                  + Add Account
                </button>
              </div>
              <div className="accounts-list">
                {accounts.map((account) => (
                  <div key={account.id} className="account-item">
                    <div className="account-info">
                      <p className="account-name">{account.institution_name}</p>
                      <p className="account-sub">
                        {account.account_type} • {account.account_number_masked}
                      </p>
                      <p className="account-synced text-muted">
                        {account.last_synced_at
                          ? `Last synced: ${new Date(account.last_synced_at).toLocaleDateString()}`
                          : 'Not synced yet'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="card">
            <div className="card-header">
              <h2>Recent Transactions</h2>
            </div>
            <TransactionList transactions={summary?.recentTransactions || []} />
          </div>

          {/* Bank Connection Modal */}
          <div
            className="bank-connect-modal"
            style={{ display: 'none' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                e.currentTarget.style.display = 'none';
              }
            }}
          >
            <div className="modal-content">
              <button
                className="modal-close"
                onClick={(e) => {
                  e.currentTarget.closest('.bank-connect-modal').style.display = 'none';
                }}
              >
                ✕
              </button>
              <BankConnect
                onConnected={() => {
                  document.querySelector('.bank-connect-modal').style.display = 'none';
                  handleBankConnected();
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon, color }) {
  return (
    <div className="summary-card" style={{ borderTopColor: color }}>
      <div className="summary-icon">{icon}</div>
      <p className="summary-title">{title}</p>
      <p className="summary-value">{value}</p>
    </div>
  );
}

export default HomePage;
