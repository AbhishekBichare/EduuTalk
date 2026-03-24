import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || "AIzaSyCFmBTBCSwRrB9Tas1EGwV6Wrd8jEycL1k"

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json()

    if (!query) {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      )
    }

    const youtube = google.youtube({
      version: "v3",
      auth: YOUTUBE_API_KEY,
    })

    const searchResponse = await youtube.search.list({
      q: query,
      part: ["snippet"],
      type: ["video"],
      maxResults: 12,
      order: "relevance",
    })

    const videos = searchResponse.data.items?.map((item) => ({
      videoId: item.id?.videoId,
      title: item.snippet?.title,
      description: item.snippet?.description,
      channelTitle: item.snippet?.channelTitle,
      thumbnail: item.snippet?.thumbnails?.high?.url,
      publishedAt: item.snippet?.publishedAt,
    })) || []

    return NextResponse.json({ videos })
  } catch (error) {
    console.error("YouTube search error:", error)
    return NextResponse.json(
      { error: "Failed to search videos" },
      { status: 500 }
    )
  }
}