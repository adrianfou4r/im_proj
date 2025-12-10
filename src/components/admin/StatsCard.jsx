import { TrendingUp, TrendingDown } from "lucide-react"

export default function StatsCard({ title, value, change, icon: Icon, trend }) {
  return (
    <div className="bg-white rounded-lg shadow p-6 border transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <div
              className={`flex items-center gap-1 mt-2 text-sm transition-all duration-200 ${trend === "up" ? "text-green-600" : "text-red-600"}`}
            >
              {trend === "up" ? (
                <TrendingUp className="w-4 h-4 animate-in slide-in-from-bottom-2 duration-300" />
              ) : (
                <TrendingDown className="w-4 h-4 animate-in slide-in-from-top-2 duration-300" />
              )}
              <span>{change}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className="bg-gray-100 p-3 rounded-lg transition-all duration-300 hover:bg-gray-200 hover:rotate-6">
            <Icon className="w-6 h-6 text-gray-900" />
          </div>
        )}
      </div>
    </div>
  )
}
