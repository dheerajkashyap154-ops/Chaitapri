import React from 'react';

interface InteractionToastProps {
  message: string | null;
}

export const InteractionToast: React.FC<InteractionToastProps> = ({ message }) => {
  return (
    <div
      className={`toast ${message ? 'show' : ''}`}
      id="toast"
      role="status"
      aria-live="polite"
    >
      {message || ''}
    </div>
  );
};
