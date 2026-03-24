import { NextRequest, NextResponse } from "next/server"
import * as cheerio from "cheerio"
import axios from "axios"

export async function POST(request: NextRequest) {
  try {
    const { keyword, maxResults = 10 } = await request.json()

    if (!keyword) {
      return NextResponse.json(
        { error: "Keyword is required" },
        { status: 400 }
      )
    }

    // arXiv search URL
    const encodedQuery = encodeURIComponent(keyword)
    const validSizes = [25, 50, 100, 200]
    const size = validSizes.find(s => s >= maxResults) || 25

    const url = `https://arxiv.org/search/?query=${encodedQuery}&searchtype=all&abstracts=show&order=-announced_date_first&size=${size}`

    // Add delay to be respectful to arXiv
    await new Promise(resolve => setTimeout(resolve, 2000))

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      timeout: 15000
    })

    const $ = cheerio.load(response.data)
    const papers: any[] = []

    $('.arxiv-result').each((index, element) => {
      if (papers.length >= maxResults) return false

      try {
        const title = $(element).find('p.title.is-5.mathjax').first().text().trim() ||
                     $(element).find('p.title').first().text().trim()

        const authors = $(element).find('p.authors').text().replace('Authors:', '').trim()

        const abstract = $(element).find('span.abstract-full').text().trim() ||
                        $(element).find('p.abstract').text().trim()

        const link = $(element).find('p.list-title a').attr('href')
        const fullLink = link?.startsWith('/') ? `https://arxiv.org${link}` : link

        if (title && abstract) {
          papers.push({
            Title: title,
            Authors: authors || "Authors not listed",
            Abstract: abstract,
            Link: fullLink || "Link not available"
          })
        }
      } catch (error) {
        console.error("Error parsing paper:", error)
      }
    })

    return NextResponse.json({ papers })
  } catch (error) {
    console.error("arXiv search error:", error)
    return NextResponse.json(
      { error: "Failed to search arXiv papers" },
      { status: 500 }
    )
  }
}