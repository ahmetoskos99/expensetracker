import React, { useEffect, useState } from 'react';
import { usePlaidLink } from '@plaid/react-plaid-link';
import { toast } from 'react-toastify';
import { plaidAPI } from '../services/api';
import './BankConnect.css';

function BankConnect({ onConnected }) {
  const [linkToken, setLinkToken] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    initPlaidLink();
  }, []);

  const initPlaidLink = async () => {
    setLoading(true);
    try {
      const response = await plaidAPI.createLinkToken();
      setLinkToken(response.data.linkToken);
    } catch (error) {
      toast.error('Failed to initialize bank connection');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: async (publicToken, metadata) => {
      try {
        await plaidAPI.exchangeToken(publicToken);
        toast.success('Bank account connected successfully!');
        onConnected();
      } catch (error) {
        toast.error('Failed to connect bank account');
        console.error('Error:', error);
      }
    },
    onExit: (err, metadata) => {
      if (err) {
        console.error('Plaid exit error:', err);
      }
    },
  });

  return (
    <div className="bank-connect">
      <div className="bank-connect-icon">🏦</div>
      <h2>Connect Your Bank Account</h2>
      <p>Link your bank account to automatically sync transactions and categorize expenses</p>

      <div className="bank-features">
        <div className="feature">
          <span className="feature-icon">✓</span>
          <p>Automatic transaction import</p>
        </div>
        <div className="feature">
          <span className="feature-icon">✓</span>
          <p>Real-time balance updates</p>
        </div>
        <div className="feature">
          <span className="feature-icon">✓</span>
          <p>Smart categorization</p>
        </div>
        <div className="feature">
          <span className="feature-icon">✓</span>
          <p>Secure & encrypted</p>
        </div>
      </div>

      <button
        onClick={() => open()}
        className="btn btn-primary btn-large"
        disabled={!ready || loading}
      >
        {loading ? 'Initializing...' : 'Connect Bank Account'}
      </button>

      <p className="bank-connect-security">
        🔒 Your financial data is encrypted and secure. We use Plaid to connect to your bank.
      </p>
    </div>
  );
}

export default BankConnect;
