import React from 'react';
import { ShopConfig } from '../types';

interface ShopSignProps {
  config: ShopConfig;
  onClick?: () => void;
}

export const ShopSign: React.FC<ShopSignProps> = ({ config, onClick }) => {
  return (
    <div
      className="top-left"
      id="shopSign"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
      title={onClick ? 'Click to customize shop info' : undefined}
    >
      <div className="shop-name">{config.shopName || 'KASHYAP TEA STALL'}</div>
      <div className="established">
        {config.established?.toUpperCase().includes('EST')
          ? config.established
          : `EST. ${config.established || '1998'}`}
      </div>
    </div>
  );
};
