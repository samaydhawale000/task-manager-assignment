import { NextRequest, NextResponse } from "next/server";
import { generateText } from "ai";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import Task from "@/models/Task";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const recentTasks = await Task.find({
      assignedTo: user.userId,
      createdAt: {
        $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const { prompt } = await request.json();

    const systemPrompt = `
You are a productivity assistant helping a user manage their tasks.

Recent tasks:
${JSON.stringify(
  recentTasks.map((t) => ({
    title: t.title,
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate,
  })),
  null,
  2,
)}

User query:
${prompt}

Return ONLY valid JSON in this format:
{
  "suggestions": [
    {
      "type": "categorization" | "prioritization" | "scheduling" | "breakdown",
      "title": "Suggestion title",
      "description": "Detailed suggestion",
      "actionItems": ["Action 1", "Action 2"]
    }
  ]
}
`;

    const result = await generateText({
      model: google("models/gemini-2.5-flash"),
      prompt: systemPrompt,
      temperature: 0.7,
      maxTokens: 500,
    });

    // Clean Gemini output
    const cleanedText = result.text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    try {
      const suggestions = JSON.parse(cleanedText);
      return NextResponse.json(suggestions);
    } catch {
      // Fallback if Gemini returns non-JSON
      return NextResponse.json({
        suggestions: [
          {
            type: "general",
            title: "Productivity Tip",
            description: cleanedText,
            actionItems: [
              "Review this suggestion",
              "Apply relevant actions to your tasks",
            ],
          },
        ],
      });
    }
  } catch (error) {
    console.error("Error generating AI suggestions:", error);
    return NextResponse.json(
      { error: "Failed to generate suggestions" },
      { status: 500 },
    );
  }
}
