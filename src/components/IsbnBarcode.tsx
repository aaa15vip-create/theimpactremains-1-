import React from 'react';

interface IsbnBarcodeProps {
  isbn: string;
  compact?: boolean;
  showDownload?: boolean;
}

export const IsbnBarcode: React.FC<IsbnBarcodeProps> = ({ isbn, compact }) => {
  return (
    <div className={`flex flex-col items-center gap-1 ${compact ? 'p-1' : 'p-2'}`}>
      <div className="rounded border border-black/10 bg-white p-2">
        <div className="font-mono text-xs tracking-widest text-black">||| |||||| |||||||</div>
      </div>
      <span className="text-[10px] text-gray-500 font-mono">ISBN: {isbn}</span>
    </div>
  );
};

export default IsbnBarcode;
