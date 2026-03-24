import { NextRequest, NextResponse } from "next/server"
import PptxGenJS from "pptxgenjs"

export async function POST(request: NextRequest) {
  try {
    const { papers, title, slidesPerPaper, themeColor } = await request.json()

    if (!papers || !Array.isArray(papers) || papers.length === 0) {
      return NextResponse.json(
        { error: "Papers data is required" },
        { status: 400 }
      )
    }

    // Create presentation
    const pptx = new PptxGenJS()

    // Set presentation properties
    pptx.author = "EduTalk Research Assistant"
    pptx.company = "EduTalk"
    pptx.subject = "Research Papers Analysis"
    pptx.title = title || "Research Papers Analysis"

    // Define theme colors
    const themes = {
      blue: { primary: "1E40AF", secondary: "3B82F6", accent: "DBEAFE" },
      red: { primary: "DC2626", secondary: "EF4444", accent: "FEE2E2" },
      green: { primary: "059669", secondary: "10B981", accent: "D1FAE5" },
      purple: { primary: "7C3AED", secondary: "8B5CF6", accent: "EDE9FE" }
    }

    const theme = themes[themeColor as keyof typeof themes] || themes.blue

    // Title slide
    const titleSlide = pptx.addSlide()
    titleSlide.background = { color: theme.primary }
    titleSlide.addText(title || "Research Papers Analysis", {
      x: 0.5,
      y: 1.0,
      w: 9.0,
      h: 1.5,
      fontSize: 44,
      color: "FFFFFF",
      bold: true,
      align: "center",
      valign: "middle"
    })
    titleSlide.addText(`${papers.length} Research Papers`, {
      x: 0.5,
      y: 2.8,
      w: 9.0,
      h: 0.8,
      fontSize: 24,
      color: "FFFFFF",
      align: "center"
    })

    // Add slides for each paper
    papers.forEach((paper: any, index: number) => {
      // Title slide for each paper
      const paperTitleSlide = pptx.addSlide()
      paperTitleSlide.background = { color: theme.secondary }
      paperTitleSlide.addText(`Paper ${index + 1}`, {
        x: 0.5,
        y: 0.5,
        w: 9.0,
        h: 0.8,
        fontSize: 32,
        color: "FFFFFF",
        bold: true,
        align: "center"
      })
      paperTitleSlide.addText(paper.Title || "Untitled", {
        x: 0.5,
        y: 1.5,
        w: 9.0,
        h: 1.2,
        fontSize: 24,
        color: "FFFFFF",
        align: "center",
        wrap: true
      })
      paperTitleSlide.addText(`Authors: ${paper.Authors || "Unknown"}`, {
        x: 0.5,
        y: 3.0,
        w: 9.0,
        h: 0.5,
        fontSize: 16,
        color: "FFFFFF",
        align: "center"
      })

      // Abstract slide (if slidesPerPaper >= 2)
      if (slidesPerPaper >= 2) {
        const abstractSlide = pptx.addSlide()
        abstractSlide.background = { color: theme.accent }
        abstractSlide.addText("Abstract", {
          x: 0.5,
          y: 0.3,
          w: 9.0,
          h: 0.8,
          fontSize: 32,
          color: theme.primary,
          bold: true,
          align: "center"
        })

        // Split abstract into chunks for better readability
        const abstract = paper.Abstract || "No abstract available"
        const words = abstract.split(' ')
        const chunks = []
        for (let i = 0; i < words.length; i += 50) {
          chunks.push(words.slice(i, i + 50).join(' '))
        }

        chunks.forEach((chunk, chunkIndex) => {
          if (chunkIndex < 3) { // Limit to 3 chunks to fit on slide
            abstractSlide.addText(chunk, {
              x: 0.5,
              y: 1.2 + (chunkIndex * 0.8),
              w: 9.0,
              h: 0.7,
              fontSize: 16,
              color: "333333",
              align: "left",
              wrap: true
            })
          }
        })
      }

      // Key points slide (if slidesPerPaper >= 3)
      if (slidesPerPaper >= 3) {
        const keyPointsSlide = pptx.addSlide()
        keyPointsSlide.background = { color: theme.accent }
        keyPointsSlide.addText("Key Points", {
          x: 0.5,
          y: 0.3,
          w: 9.0,
          h: 0.8,
          fontSize: 32,
          color: theme.primary,
          bold: true,
          align: "center"
        })

        // Extract key sentences from abstract
        const abstract = paper.Abstract || ""
        const sentences = abstract.split(/[.!?]+/).filter(s => s.trim().length > 10)
        const keyPoints = sentences.slice(0, 5) // Take first 5 meaningful sentences

        keyPoints.forEach((point, pointIndex) => {
          keyPointsSlide.addText(`• ${point.trim()}`, {
            x: 0.8,
            y: 1.2 + (pointIndex * 0.6),
            w: 8.4,
            h: 0.5,
            fontSize: 16,
            color: "333333",
            align: "left",
            wrap: true
          })
        })
      }
    })

    // Generate the presentation as a buffer
    const pptxBuffer = await pptx.write({ outputType: 'nodebuffer' }) as Buffer

    // Return the PPT file
    return new NextResponse(new Uint8Array(pptxBuffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'Content-Disposition': `attachment; filename="${title || 'research_presentation'}.pptx"`
      }
    })

  } catch (error) {
    console.error("PPT generation error:", error)
    return NextResponse.json(
      { error: "Failed to generate presentation" },
      { status: 500 }
    )
  }
}