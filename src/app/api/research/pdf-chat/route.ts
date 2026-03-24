import { NextRequest, NextResponse } from "next/server"

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyAiFzUha83E6QvKsxCQkUOkh2Zu-rbIH-s"
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("pdf") as File
    const question = formData.get("question") as string

    if (!file) {
      return NextResponse.json(
        { error: "PDF file is required" },
        { status: 400 }
      )
    }

    if (!question) {
      return NextResponse.json(
        { error: "Question is required" },
        { status: 400 }
      )
    }

    // Convert file to buffer for PDF processing
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    let pdfText = ""
    let numPages = 1

    try {
      // Try to use a simple text extraction approach
      // Convert buffer to string and look for text patterns
      const textDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: false })
      const rawText = textDecoder.decode(buffer)

      // Look for PDF text objects (this is a basic approach)
      const textObjects = rawText.match(/BT[\s\S]*?ET/g) || []
      const extractedTexts: string[] = []

      for (const obj of textObjects.slice(0, 50)) { // Limit processing
        // Extract text between parentheses and brackets
        const textMatches = obj.match(/\(([^)]+)\)/g) || []
        const cleanText = textMatches
          .map(match => match.slice(1, -1).replace(/\\r/g, '').replace(/\\n/g, ' '))
          .join(' ')
        if (cleanText.trim().length > 3) {
          extractedTexts.push(cleanText.trim())
        }
      }

      pdfText = extractedTexts.join(' ').replace(/\s+/g, ' ')

      // If we didn't get much text, try a different approach
      if (pdfText.length < 200) {
        // Look for readable text patterns in the raw content
        const readablePatterns = rawText.match(/[A-Z][a-zA-Z\s]{10,}/g) || []
        pdfText = readablePatterns.slice(0, 20).join(' ')
      }

      // Estimate pages (rough calculation)
      numPages = Math.max(1, Math.floor(buffer.length / 50000)) // Rough estimate

    } catch (pdfError) {
      console.warn("PDF parsing failed, using basic fallback:", pdfError)
      pdfText = `Document: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB). This PDF contains content that may include text, images, and other elements.`
      numPages = 1
    }

    // Ensure we have some content
    if (!pdfText || pdfText.trim().length < 50) {
      pdfText = `This is a PDF document named "${file.name}" with ${numPages} page(s) and a file size of ${(file.size / 1024 / 1024).toFixed(2)} MB. The document appears to contain content that could not be fully extracted as plain text. It may include images, complex formatting, or scanned content.`
    }

    if (!pdfText || pdfText.trim().length === 0) {
      return NextResponse.json(
        { error: "Could not extract meaningful text from PDF" },
        { status: 400 }
      )
    }

    // Prepare context (limit to reasonable size for API)
    const maxContextLength = 15000 // Increased for better context
    const context = pdfText.length > maxContextLength
      ? pdfText.substring(0, maxContextLength) + "\n\n[Content truncated for length...]"
      : pdfText

    // Create prompt for Gemini
    const prompt = `
You are a helpful AI assistant that answers questions about PDF documents. You have been provided with the extracted text content from a PDF document.

DOCUMENT INFORMATION:
- File Name: ${file.name}
- File Size: ${(file.size / 1024 / 1024).toFixed(2)} MB
- Pages: ${numPages}

DOCUMENT CONTENT:
${context}

QUESTION: ${question}

Please provide a clear, accurate answer based on the document content above. If the information cannot be found in the document, say so clearly. Be specific and reference relevant parts of the content when possible.

If the document content seems incomplete or you cannot find the requested information, please let the user know.
`

    // Call Gemini API
    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    })

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`)
    }

    const data = await response.json()
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text ||
                   "Sorry, I couldn't generate an answer for your question."

    return NextResponse.json({
      answer,
      pdfInfo: {
        pages: numPages,
        title: file.name,
        size: file.size,
        extractedTextLength: pdfText.length
      }
    })

  } catch (error) {
    console.error("PDF chat error:", error)
    return NextResponse.json(
      { error: "Failed to process PDF or generate answer. Please try again." },
      { status: 500 }
    )
  }
}