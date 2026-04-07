import type { RentData } from '../../types/rent';

interface RentInfoCardProps {
  neighbourhood: RentData;
}

export function RentInfoCard({ neighbourhood }: RentInfoCardProps) {
  const { neighbourhood: name, avgRent2021, estimatedRent2026 } = neighbourhood;
  const increase = estimatedRent2026 - avgRent2021;
  const pct = Math.round((increase / avgRent2021) * 100);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-gray-900 leading-tight">{name}</h2>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-xs text-gray-500 mb-1">2021 Avg Rent</p>
          <p className="text-2xl font-bold text-gray-800">
            ${avgRent2021.toLocaleString()}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">per month</p>
        </div>

        <div className="bg-orange-50 rounded-xl p-3">
          <p className="text-xs text-orange-500 mb-1">2026 Estimated</p>
          <p className="text-2xl font-bold text-orange-700">
            ${estimatedRent2026.toLocaleString()}
          </p>
          <p className="text-xs text-orange-400 mt-0.5">per month</p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-500">
        <span className="inline-flex items-center gap-1 bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-xs font-medium">
          +{pct}% over 5 years
        </span>
        <span>+${increase.toLocaleString()} / month increase</span>
      </div>
    </div>
  );
}
