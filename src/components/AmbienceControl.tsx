import React from 'react';

interface AmbienceControlProps {
  enabled: boolean;
  volume: number;
  onVolumeChange: (volume: number) => void;
  onToggle: () => void;
}

export const AmbienceControl: React.FC<AmbienceControlProps> = ({
  enabled,
  volume,
  onVolumeChange,
  onToggle,
}) => {
  return (
    <div className="ambience-wrapper">

      {/* Volume row */}
      <div className="ambience-volume-row">

        <button
          type="button"
          className="ambience-icon-button"
          onClick={onToggle}
          title={enabled ? 'Turn ambience off' : 'Turn ambience on'}
          aria-label={enabled ? 'Turn ambience off' : 'Turn ambience on'}
        >
          {enabled ? '🔊' : '🔇'}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={enabled ? volume : 0}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          className="ambience-slider"
          aria-label="Ambience volume"
        />

      </div>

      {/* Label */}
      <div className="control-label">
        AMBIENCE
      </div>

    </div>
  );
};