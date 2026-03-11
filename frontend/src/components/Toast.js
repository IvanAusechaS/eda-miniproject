'use client';

import { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose, duration = 5000 }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-content">
        <div className="toast-icon">
          {type === 'success' && 'OK'}
          {type === 'error' && 'X'}
          {type === 'info' && 'i'}
        </div>
        <div className="toast-message">
          <strong>{type === 'success' ? 'Success!' : type === 'error' ? 'Error!' : 'Info'}</strong>
          <p>{message}</p>
        </div>
      </div>
      <button className="toast-close" onClick={onClose}>×</button>
    </div>
  );
}
