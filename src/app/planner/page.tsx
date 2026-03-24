"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { BookOpen, Play, Search, Sparkles } from "lucide-react"

interface CoursePlan {
  subject: string
  level: string
  duration: string
  focusAreas: string[]
  prerequisites: string[]
  tools: string[]
  outline?: string
}

interface VideoResult {
  videoId: string
  title: string
  description: string
  channelTitle: string
  thumbnail: string
  publishedAt: string
}

export default function PlannerPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("outline")
  const [coursePlan, setCoursePlan] = useState<CoursePlan>({
    subject: "Machine Learning",
    level: "Intermediate",
    duration: "10 weeks",
    focusAreas: ["Supervised Learning", "Unsupervised Learning"],
    prerequisites: ["Python", "Linear Algebra"],
    tools: ["scikit-learn", "TensorFlow"],
  })
  const [outline, setOutline] = useState("")
  const [lessonPlan, setLessonPlan] = useState("")
  const [videoQuery, setVideoQuery] = useState("")
  const [videos, setVideos] = useState<VideoResult[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
      return
    }
  }, [status, router])

  const generateOutline = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/course/outline", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(coursePlan),
      })
      const data = await response.json()
      setOutline(data.outline || "Error generating outline")
    } catch (error) {
      setOutline("Error generating course outline")
    } finally {
      setLoading(false)
    }
  }

  const generateLessonPlan = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/course/lesson", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: coursePlan.subject,
          duration: "90 minutes",
          level: coursePlan.level,
          tools: coursePlan.tools,
        }),
      })
      const data = await response.json()
      setLessonPlan(data.lessonPlan || "Error generating lesson plan")
    } catch (error) {
      setLessonPlan("Error generating lesson plan")
    } finally {
      setLoading(false)
    }
  }

  const searchVideos = async () => {
    if (!videoQuery.trim()) return

    setLoading(true)
    try {
      const response = await fetch("/api/videos/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query: videoQuery }),
      })
      const data = await response.json()
      setVideos(data.videos || [])
    } catch (error) {
      console.error("Error searching videos:", error)
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading planner...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Course Planning Assistant
          </h1>
          <p className="text-gray-600">
            AI-powered course design and educational content creation
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: "outline", label: "Course Outline", icon: BookOpen },
                { id: "lesson", label: "Lesson Plan", icon: Sparkles },
                { id: "videos", label: "Video Resources", icon: Play },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              {activeTab === "outline" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Course Outline</h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={coursePlan.subject}
                      onChange={(e) => setCoursePlan({...coursePlan, subject: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Level
                    </label>
                    <select
                      value={coursePlan.level}
                      onChange={(e) => setCoursePlan({...coursePlan, level: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={coursePlan.duration}
                      onChange={(e) => setCoursePlan({...coursePlan, duration: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Focus Areas
                    </label>
                    <input
                      type="text"
                      value={coursePlan.focusAreas.join(", ")}
                      onChange={(e) => setCoursePlan({...coursePlan, focusAreas: e.target.value.split(", ")})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <button
                    onClick={generateOutline}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Generating..." : "Generate Outline"}
                  </button>
                </div>
              )}

              {activeTab === "lesson" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Lesson Plan</h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Topic
                    </label>
                    <input
                      type="text"
                      value={coursePlan.subject}
                      onChange={(e) => setCoursePlan({...coursePlan, subject: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Level
                    </label>
                    <select
                      value={coursePlan.level}
                      onChange={(e) => setCoursePlan({...coursePlan, level: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>

                  <button
                    onClick={generateLessonPlan}
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Generating..." : "Generate Lesson Plan"}
                  </button>
                </div>
              )}

              {activeTab === "videos" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Video Search</h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Search Query
                    </label>
                    <input
                      type="text"
                      value={videoQuery}
                      onChange={(e) => setVideoQuery(e.target.value)}
                      placeholder="Enter topic to search..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <button
                    onClick={searchVideos}
                    disabled={loading || !videoQuery.trim()}
                    className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Searching..." : "Search Videos"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Output Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              {activeTab === "outline" && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Outline</h3>
                  {outline ? (
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <div className="prose prose-sm max-w-none">
                        {formatCourseOutline(outline)}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">No course outline generated yet</p>
                      <p className="text-sm text-gray-500">Fill in the details and click "Generate Outline"</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "lesson" && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Lesson Plan</h3>
                  {lessonPlan ? (
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                      <div className="prose prose-sm max-w-none">
                        {formatLessonPlan(lessonPlan)}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">No lesson plan generated yet</p>
                      <p className="text-sm text-gray-500">Fill in the details and click "Generate Lesson Plan"</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "videos" && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Video Resources</h3>
                  {videos.length > 0 ? (
                    <div className="grid gap-4">
                      {videos.map((video) => (
                        <div key={video.videoId} className="flex bg-gray-50 rounded-lg p-4">
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            className="w-24 h-18 object-cover rounded mr-4"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-1">{video.title}</h4>
                            <p className="text-sm text-gray-600 mb-2">{video.channelTitle}</p>
                            <p className="text-sm text-gray-500 line-clamp-2">{video.description}</p>
                            <a
                              href={`https://www.youtube.com/watch?v=${video.videoId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mt-2"
                            >
                              <Play className="w-4 h-4 mr-1" />
                              Watch on YouTube
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">Search for educational videos to get started</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const formatCourseOutline = (text: string) => {
  const lines = text.split('\n').filter(line => line.trim())
  const sections: React.ReactElement[] = []
  let currentSection = ''
  let currentContent: string[] = []

  const addSection = () => {
    if (currentSection && currentContent.length > 0) {
      sections.push(
        <div key={sections.length} className="mb-6">
          <h4 className="text-lg font-semibold text-blue-600 mb-3 border-b border-blue-200 pb-2">
            {currentSection}
          </h4>
          <div className="space-y-2">
            {currentContent.map((item, idx) => (
              <div key={idx} className="flex items-start">
                <span className="text-blue-500 mr-2 mt-1">•</span>
                <span className="text-gray-700 leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>
      )
    }
  }

  lines.forEach(line => {
    const trimmed = line.trim()
    if (trimmed.includes(':') && !trimmed.startsWith('•') && !trimmed.startsWith('-')) {
      addSection()
      currentSection = trimmed.split(':')[0].trim()
      currentContent = [trimmed.split(':').slice(1).join(':').trim()].filter(Boolean)
    } else if (trimmed.startsWith('•') || trimmed.startsWith('-')) {
      currentContent.push(trimmed.substring(1).trim())
    } else if (trimmed) {
      currentContent.push(trimmed)
    }
  })

  addSection()

  return sections.length > 0 ? sections : (
    <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
      {text}
    </div>
  )
}

const formatLessonPlan = (text: string) => {
  const lines = text.split('\n').filter(line => line.trim())
  const sections: React.ReactElement[] = []
  let currentSection = ''
  let currentContent: string[] = []

  const addSection = () => {
    if (currentSection && currentContent.length > 0) {
      const isTimeBased = currentSection.toLowerCase().includes('timing') || currentSection.toLowerCase().includes('duration')
      const isList = currentContent.some(item => item.startsWith('•') || item.startsWith('-') || /^\d+\./.test(item))

      sections.push(
        <div key={sections.length} className="mb-6">
          <h4 className="text-lg font-semibold text-green-600 mb-3 border-b border-green-200 pb-2">
            {currentSection}
          </h4>
          <div className={isTimeBased ? "bg-green-50 p-4 rounded-lg" : ""}>
            {isList ? (
              <ul className="space-y-2">
                {currentContent.map((item, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-green-500 mr-2 mt-1 font-bold">
                      {item.match(/^\d+\./) ? item.split('.')[0] + '.' : '•'}
                    </span>
                    <span className="text-gray-700 leading-relaxed">
                      {item.replace(/^\d+\.\s*/, '')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-2">
                {currentContent.map((item, idx) => (
                  <p key={idx} className="text-gray-700 leading-relaxed">{item}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      )
    }
  }

  lines.forEach(line => {
    const trimmed = line.trim()
    if (trimmed.includes(':') && !trimmed.startsWith('•') && !trimmed.startsWith('-') && !/^\d+\./.test(trimmed)) {
      addSection()
      currentSection = trimmed.split(':')[0].trim()
      currentContent = [trimmed.split(':').slice(1).join(':').trim()].filter(Boolean)
    } else if (trimmed.startsWith('•') || trimmed.startsWith('-') || /^\d+\./.test(trimmed)) {
      currentContent.push(trimmed)
    } else if (trimmed && !currentSection.includes(trimmed.split(':')[0]?.trim() || '')) {
      if (currentContent.length === 0) {
        currentSection = trimmed
      } else {
        currentContent.push(trimmed)
      }
    }
  })

  addSection()

  return sections.length > 0 ? sections : (
    <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
      {text}
    </div>
  )
}