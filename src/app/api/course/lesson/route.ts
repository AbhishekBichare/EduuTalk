import { NextRequest, NextResponse } from "next/server"

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyAiFzUha83E6QvKsxCQkUOkh2Zu-rbIH-s"
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

export async function POST(request: NextRequest) {
  try {
    const { topic, duration, level, tools } = await request.json()

    const prompt = `
Create a detailed lesson plan for "${topic}".

Duration: ${duration}
Level: ${level}
${tools?.length ? `Tools/Technologies: ${tools.join(", ")}` : ""}

Include the following sections:
1. Learning Objectives
2. Materials Needed
3. Lesson Structure (with timing)
4. Key Concepts and Content
5. Teaching Activities
6. Student Activities
7. Assessment/Evaluation
8. Homework/Extension Activities
9. Differentiation Strategies

Format the response in a clear, professional manner suitable for educators.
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
    const lessonPlan = data.candidates?.[0]?.content?.parts?.[0]?.text || "Error generating lesson plan"

    return NextResponse.json({ lessonPlan })
  } catch (error) {
    console.error("Lesson plan generation error:", error)
    return NextResponse.json(
      { error: "Failed to generate lesson plan" },
      { status: 500 }
    )
  }
}