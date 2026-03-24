"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { BarChart3, Users, Clock, Star, BookOpen } from "lucide-react"

interface EducatorMetrics {
  educator_id: string
  name: string
  department: string
  experience_years: number
  qualification: string
  specialization: string
  class_id: number
  student_rating: number
  attendance_rate: number
  on_time_ratio: number
  slightly_late_ratio: number
  avg_delay_minutes: number
  total_hours: number
  avg_hours_per_class: number
  coverage_pct: number
  modules_covered: number
  avg_score: number
  score_std: number
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [metrics, setMetrics] = useState<EducatorMetrics[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
      return
    }

    if (status === "authenticated") {
      fetchAnalyticsData()
    }
  }, [status, router])

  const fetchAnalyticsData = async () => {
    try {
      // For now, use sample data similar to the original Dash app
      const sampleData: EducatorMetrics[] = [
        {
          educator_id: "1",
          name: "Dr. Sarah Johnson",
          department: "Computer Science",
          experience_years: 8,
          qualification: "Ph.D.",
          specialization: "Machine Learning",
          class_id: 25,
          student_rating: 4.5,
          attendance_rate: 0.92,
          on_time_ratio: 0.88,
          slightly_late_ratio: 0.12,
          avg_delay_minutes: 3.2,
          total_hours: 125.0,
          avg_hours_per_class: 1.8,
          coverage_pct: 85.0,
          modules_covered: 12,
          avg_score: 82.5,
          score_std: 8.5
        },
        {
          educator_id: "2",
          name: "Dr. Michael Chen",
          department: "Mathematics",
          experience_years: 12,
          qualification: "Ph.D.",
          specialization: "Calculus",
          class_id: 30,
          student_rating: 4.2,
          attendance_rate: 0.89,
          on_time_ratio: 0.85,
          slightly_late_ratio: 0.15,
          avg_delay_minutes: 4.1,
          total_hours: 135.0,
          avg_hours_per_class: 1.9,
          coverage_pct: 78.0,
          modules_covered: 10,
          avg_score: 79.2,
          score_std: 9.2
        },
        {
          educator_id: "3",
          name: "Dr. Emily Rodriguez",
          department: "Physics",
          experience_years: 6,
          qualification: "Ph.D.",
          specialization: "Quantum Physics",
          class_id: 20,
          student_rating: 4.7,
          attendance_rate: 0.95,
          on_time_ratio: 0.92,
          slightly_late_ratio: 0.08,
          avg_delay_minutes: 2.1,
          total_hours: 110.0,
          avg_hours_per_class: 1.7,
          coverage_pct: 92.0,
          modules_covered: 14,
          avg_score: 87.1,
          score_std: 6.8
        }
      ]
      setMetrics(sampleData)
    } catch (error) {
      console.error("Error fetching analytics data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const totalEducators = metrics.length
  const avgRating = metrics.reduce((sum, m) => sum + m.student_rating, 0) / totalEducators
  const totalClasses = metrics.reduce((sum, m) => sum + m.class_id, 0)
  const avgAttendance = metrics.reduce((sum, m) => sum + m.attendance_rate, 0) / totalEducators
  const totalHours = metrics.reduce((sum, m) => sum + m.total_hours, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Educator Performance Analytics
          </h1>
          <p className="text-gray-600">
            Comprehensive insights into teaching performance and student engagement
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Educators</p>
                <p className="text-2xl font-bold text-gray-900">{totalEducators}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Star className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-gray-900">{avgRating.toFixed(1)}/5</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Classes</p>
                <p className="text-2xl font-bold text-gray-900">{totalClasses}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Hours</p>
                <p className="text-2xl font-bold text-gray-900">{totalHours.toFixed(0)}h</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Ratings</h3>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <BarChart3 className="h-12 w-12" />
              <span className="ml-2">Chart will be implemented with Recharts</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance Rates</h3>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <BarChart3 className="h-12 w-12" />
              <span className="ml-2">Chart will be implemented with Recharts</span>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Detailed Metrics</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Educator
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Attendance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Classes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hours
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {metrics.map((metric) => (
                  <tr key={metric.educator_id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{metric.name}</div>
                      <div className="text-sm text-gray-500">{metric.specialization}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {metric.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {metric.student_rating.toFixed(1)}/5
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(metric.attendance_rate * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {metric.class_id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {metric.total_hours.toFixed(1)}h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}