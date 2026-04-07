import { MapPin } from 'lucide-react';

function App() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-100">
      <h1 className="text-3xl font-bold text-blue-600 flex items-center gap-2">
        <MapPin /> Toronto Parking Helper
      </h1>
      <p className="mt-4 text-gray-600">Tailwind v4 설정 완료!</p>
    </div>
  )
}

export default App