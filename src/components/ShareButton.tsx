import React from 'react';

interface ShareButtonProps {
  onNotify: (msg: string) => void;
}

export const ShareButton: React.FC<ShareButtonProps> = ({ onNotify }) => {
  const handleShare = async () => {
    const shareData = {
      title: 'Kashyap Tea Stall — Chai Radio',
      text: 'Chai peene chalein? ☕',
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        onNotify('LINK COPIED');
      }
    } catch {
      // User cancelled or clipboard fallback
    }
  };

  return (
    <button
      type="button"
      className="top-control"
      id="shareBtn"
      title="Share"
      onClick={handleShare}
      aria-label="Share"
    >
      <div className="icon">↗</div>
      <div className="control-label">SHARE</div>
    </button>
  );
};
