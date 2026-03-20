import React from 'react';
import './TransactionList.css';

function TransactionList({ transactions }) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="transactions-empty">
        <p className="text-muted">No transactions yet. Connect your bank account to get started.</p>
      </div>
    );
  }

  return (
    <div className="transactions-list">
      <div className="transactions-header">
        <div className="trans-col-description">Description</div>
        <div className="trans-col-category">Category</div>
        <div className="trans-col-date">Date</div>
        <div className="trans-col-amount">Amount</div>
      </div>
      {transactions.map((transaction) => (
        <div key={transaction.id} className="transaction-row">
          <div className="trans-col-description">
            <div className="trans-merchant">{transaction.merchant || transaction.description}</div>
            {transaction.merchant && transaction.description !== transaction.merchant && (
              <div className="trans-desc">{transaction.description}</div>
            )}
          </div>
          <div className="trans-col-category">
            <span className="category-badge">{transaction.category}</span>
          </div>
          <div className="trans-col-date">
            {new Date(transaction.transaction_date).toLocaleDateString()}
          </div>
          <div className={`trans-col-amount ${transaction.amount > 0 ? 'positive' : 'negative'}`}>
            {transaction.amount > 0 ? '+' : ''} ${Math.abs(transaction.amount).toFixed(2)}
          </div>
        </div>
      ))}
    </div>
  );
}

export default TransactionList;
