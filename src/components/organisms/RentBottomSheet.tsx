import { X } from 'lucide-react';
import type { RentData } from '../../types/rent';
import { RentInfoCard } from '../molecules/RentInfoCard';

interface RentBottomSheetProps {
  neighbourhood: RentData | null;
  onClose: () => void;
}

export function RentBottomSheet({ neighbourhood, onClose }: RentBottomSheetProps) {
  const isOpen = neighbourhood !== null;

  return (
    <div
      className={[
        'fixed bottom-0 left-0 right-0 z-[1000]',
        'bg-white rounded-t-2xl shadow-2xl',
        'px-5 pt-4 pb-8',
        'transition-transform duration-300 ease-out',
        isOpen ? 'translate-y-0' : 'translate-y-full',
      ].join(' ')}
      style={{ maxHeight: '40vh' }}
    >
      {/* Drag handle */}
      <div className="flex justify-center mb-3">
        <div className="w-10 h-1 rounded-full bg-gray-300" />
      </div>

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
        aria-label="Close"
      >
        <X size={18} />
      </button>

      {neighbourhood && <RentInfoCard neighbourhood={neighbourhood} />}
    </div>
  );
}
