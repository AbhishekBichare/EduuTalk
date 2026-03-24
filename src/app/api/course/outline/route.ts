import { NextRequest, NextResponse } from "next/server"

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyAiFzUha83E6QvKsxCQkUOkh2Zu-rbIH-s"
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

export async function POST(request: NextRequest) {
  try {
    const { subject, level, duration, focusAreas, prerequisites, tools } = await request.json()

    const prompt = `
Create a detailed ${subject} course outline.

Level: ${level}
Duration: ${duration}
Focus Areas: ${focusAreas?.join(", ") || "General"}
${prerequisites?.length ? `Prerequisites: ${prerequisites.join(", ")}` : ""}
${tools?.length ? `Tools: ${tools.join(", ")}` : ""}

Include:
- Course overview and objectives
- Weekly modules with detailed topics
- Hands-on projects and assignments
- Assessment plan
- Resources and materials
- Learning outcomes

Format the response in a clear, structured manner.
`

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
    const outline = data.candidates?.[0]?.content?.parts?.[0]?.text || "Error generating outline"

    return NextResponse.json({ outline })
  } catch (error) {
    console.error("Course outline generation error:", error)
    return NextResponse.json(
      { error: "Failed to generate course outline" },
      { status: 500 }
    )
  }
}