"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { FileText, Presentation, MessageSquare, Download, Search } from "lucide-react"

interface ResearchPaper {
  Title: string
  Authors: string
  Abstract: string
  Link: string
}

export default function ResearchPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("scraper")
  const [keyword, setKeyword] = useState("machine learning")
  const [numPapers, setNumPapers] = useState(10)
  const [papers, setPapers] = useState<ResearchPaper[]>([])
  const [loading, setLoading] = useState(false)

  // PPT Generator state
  const [pptTitle, setPptTitle] = useState("Research Papers Analysis")
  const [slidesPerPaper, setSlidesPerPaper] = useState(3)
  const [themeColor, setThemeColor] = useState("blue")

  // PDF Chat state
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [pdfUploaded, setPdfUploaded] = useState(false)
  const [pdfInfo, setPdfInfo] = useState<{ pages: number } | null>(null)
  const [chatQuestion, setChatQuestion] = useState("")
  const [chatAnswer, setChatAnswer] = useState("")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin")
      return
    }
  }, [status, router])

  const searchPapers = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/research/arxiv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ keyword, maxResults: numPapers }),
      })
      const data = await response.json()
      setPapers(data.papers || [])
    } catch (error) {
      console.error("Error searching papers:", error)
    } finally {
      setLoading(false)
    }
  }

  const generatePPT = async () => {
    if (papers.length === 0) return

    setLoading(true)
    try {
      const response = await fetch("/api/research/ppt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          papers,
          title: pptTitle,
          slidesPerPaper,
          themeColor,
        }),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${pptTitle || 'research_presentation'}.pptx`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        console.error("PPT generation failed")
      }
    } catch (error) {
      console.error("Error generating PPT:", error)
    } finally {
      setLoading(false)
    }
  }

  const uploadPDF = async () => {
    if (!pdfFile) return

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("pdf", pdfFile)
      formData.append("question", "Extract basic information from this PDF") // Dummy question for upload

      const response = await fetch("/api/research/pdf-chat", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setPdfInfo(data.pdfInfo)
        setPdfUploaded(true)
        setChatAnswer("PDF uploaded successfully! You can now ask questions about its content.")
      } else {
        console.error("PDF upload failed")
      }
    } catch (error) {
      console.error("Error uploading PDF:", error)
    } finally {
      setLoading(false)
    }
  }

  const askQuestion = async () => {
    if (!chatQuestion.trim() || !pdfFile) return

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("pdf", pdfFile)
      formData.append("question", chatQuestion)

      const response = await fetch("/api/research/pdf-chat", {
        method: "POST",
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setChatAnswer(data.answer)
      } else {
        setChatAnswer("Sorry, I couldn't process your question. Please try again.")
      }
    } catch (error) {
      console.error("Error asking question:", error)
      setChatAnswer("An error occurred while processing your question.")
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading research tools...</p>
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
            Research Tools
          </h1>
          <p className="text-gray-600">
            Academic paper discovery, presentation generation, and document analysis
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: "scraper", label: "Paper Scraper", icon: FileText },
                { id: "generator", label: "PPT Generator", icon: Presentation },
                { id: "chat", label: "PDF Chat", icon: MessageSquare },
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

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow">
          {activeTab === "scraper" && (
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Search Panel */}
                <div className="lg:col-span-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">arXiv Paper Search</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Keyword
                      </label>
                      <input
                        type="text"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter search keyword"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Number of Papers
                      </label>
                      <select
                        value={numPapers}
                        onChange={(e) => setNumPapers(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value={5}>5 papers</option>
                        <option value={10}>10 papers</option>
                        <option value={25}>25 papers</option>
                      </select>
                    </div>

                    <button
                      onClick={searchPapers}
                      disabled={loading}
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Searching...
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4 mr-2" />
                          Search Papers
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Results Panel */}
                <div className="lg:col-span-3">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Results</h3>
                    {papers.length > 0 && (
                      <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700">
                        <Download className="w-4 h-4 mr-2" />
                        Download CSV
                      </button>
                    )}
                  </div>

                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {papers.length > 0 ? (
                      papers.map((paper, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4">
                          <h4 className="font-semibold text-gray-900 mb-2">{paper.Title}</h4>
                          <p className="text-sm text-gray-600 mb-2">Authors: {paper.Authors}</p>
                          <p className="text-sm text-gray-700 mb-3 line-clamp-3">{paper.Abstract}</p>
                          <a
                            href={paper.Link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                          >
                            View on arXiv →
                          </a>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        {loading ? "Searching for papers..." : "No papers found. Try a different keyword."}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "generator" && (
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Settings Panel */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Presentation Settings</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Presentation Title
                      </label>
                      <input
                        type="text"
                        value={pptTitle}
                        onChange={(e) => setPptTitle(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Research Papers Analysis"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Slides per Paper
                      </label>
                      <select
                        value={slidesPerPaper}
                        onChange={(e) => setSlidesPerPaper(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value={2}>2 slides (Title + Abstract)</option>
                        <option value={3}>3 slides (+ Key Points)</option>
                        <option value={4}>4 slides (+ Methodology)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Theme Color
                      </label>
                      <select
                        value={themeColor}
                        onChange={(e) => setThemeColor(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="blue">🔵 Blue</option>
                        <option value="red">🔴 Red</option>
                        <option value="green">🟢 Green</option>
                        <option value="purple">🟣 Purple</option>
                      </select>
                    </div>

                    <button
                      onClick={generatePPT}
                      disabled={loading || papers.length === 0}
                      className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Generating...
                        </>
                      ) : (
                        <>
                          <Presentation className="w-4 h-4 mr-2" />
                          Generate Presentation
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Preview Panel */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Preview</h3>

                  {papers.length > 0 ? (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="space-y-2 text-sm text-gray-600">
                        <p><strong>Slides:</strong> {papers.length * slidesPerPaper + 1}</p>
                        <p><strong>Papers:</strong> {papers.length}</p>
                        <p><strong>Title:</strong> {pptTitle || "Research Papers Analysis"}</p>
                        <p><strong>Theme:</strong> {themeColor}</p>
                      </div>
                      <div className="mt-4 p-4 bg-white rounded border-2 border-dashed border-gray-300">
                        <Presentation className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500 text-center">
                          PPT ready for download
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 p-8 rounded-lg text-center">
                      <Presentation className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Search for papers first to generate a presentation</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "chat" && (
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Upload Panel */}
                <div className="lg:col-span-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload PDF</h3>

                  <div className="space-y-4">
                    <div
                      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors cursor-pointer"
                      onClick={() => document.getElementById('pdf-upload')?.click()}
                    >
                      <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-2">
                        {pdfFile ? pdfFile.name : "Click to select PDF"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {pdfFile ? `${(pdfFile.size / 1024 / 1024).toFixed(2)} MB` : "Max 10MB"}
                      </p>
                      <input
                        id="pdf-upload"
                        type="file"
                        accept=".pdf"
                        onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </div>

                    {pdfFile && (
                      <button
                        onClick={uploadPDF}
                        disabled={loading}
                        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? "Uploading..." : "Upload PDF"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Chat Panel */}
                <div className="lg:col-span-2">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Chat with PDF</h3>

                  {pdfUploaded ? (
                    <div className="space-y-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">
                          <strong>Uploaded:</strong> {pdfFile?.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          <strong>Pages:</strong> {pdfInfo?.pages}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <textarea
                          value={chatQuestion}
                          onChange={(e) => setChatQuestion(e.target.value)}
                          placeholder="Ask a question about the PDF..."
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 resize-none"
                          rows={3}
                        />

                        <button
                          onClick={askQuestion}
                          disabled={loading || !chatQuestion.trim()}
                          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                          {loading ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Thinking...
                            </>
                          ) : (
                            <>
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Ask Question
                            </>
                          )}
                        </button>
                      </div>

                      {chatAnswer && (
                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                          <h4 className="font-medium text-gray-900 mb-2">Answer:</h4>
                          <p className="text-gray-700 whitespace-pre-wrap">{chatAnswer}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-gray-50 p-8 rounded-lg text-center">
                      <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">Upload a PDF first to start chatting</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}