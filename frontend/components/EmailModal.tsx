import React, { useState, useEffect } from 'react';

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (email: string) => Promise<void>;
  isLoading: boolean;
}

const EmailModal: React.FC<EmailModalProps> = ({ isOpen, onClose, onSend, isLoading }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  // Email validation regex
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setError(''); // Clear error on input change
  };

  const handleSend = async () => {
    // Validate email format
    if (!email.trim()) {
      setError('Please enter an email address');
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      await onSend(email);
      // Reset form on success
      setEmail('');
      setError('');
    } catch (err) {
      // Error handling is done in parent component
      // Keep modal open for retry
    }
  };

  const handleCancel = () => {
    setEmail('');
    setError('');
    onClose();
  };

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setEmail('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50" 
        onClick={handleCancel}
      />
      
      {/* Modal Container */}
      <div className="relative bg-white border-2 border-border shadow-hard p-6 w-full max-w-md">
        <h2 className="text-2xl font-bold font-mono text-foreground mb-4">EMAIL ACTION ITEMS</h2>
        
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-bold text-foreground mb-2">
            Recipient Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            disabled={isLoading}
            placeholder="user@example.com"
            className="w-full px-3 py-2 border-2 border-border focus:outline-none focus:border-primary disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          {error && (
            <p className="mt-2 text-sm text-red-600 font-bold">{error}</p>
          )}
        </div>

        <div className="flex gap-3 justify-end">
          <button
            onClick={handleCancel}
            disabled={isLoading}
            className="px-4 py-2 border-2 border-border bg-white text-foreground shadow-hard-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={isLoading || !email.trim()}
            className="px-4 py-2 border-2 border-border bg-foreground text-background shadow-hard-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0"
          >
            {isLoading ? 'SENDING...' : 'SEND'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmailModal;
