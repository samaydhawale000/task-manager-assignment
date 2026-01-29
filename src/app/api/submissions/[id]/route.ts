import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Submission from "@/models/Submission";
import Task from "@/models/Task";
import { getCurrentUser } from "@/lib/auth";
import { submissionSchema } from "@/lib/validators";
import mongoose from "mongoose";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";

interface Params {
  params: { id: string };
}

// GET: Get a specific submission
export async function GET(request: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: "Invalid submission ID" },
        { status: 400 },
      );
    }

    const submission = await Submission.findById(params.id)
      .populate("task")
      .populate("student", "name email");

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 },
      );
    }

    // Check permissions
    if (user.role === "instructor") {
      // Instructor can view submissions for their tasks
      const task = await Task.findById(submission.task);
      if (!task || task.instructor.toString() !== user.userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    } else {
      // Student can only view their own submissions
      if (submission.student._id.toString() !== user.userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    return NextResponse.json(submission);
  } catch (error) {
    console.error("Error fetching submission:", error);
    return NextResponse.json(
      { error: "Failed to fetch submission" },
      { status: 500 },
    );
  }
}

// PUT: Update a submission (Student can update their answer, Instructor can add manual feedback)
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: "Invalid submission ID" },
        { status: 400 },
      );
    }

    const submission = await Submission.findById(params.id);
    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 },
      );
    }

    const body = await request.json();

    if (user.role === "student") {
      // Student can only update their own submission's answer
      if (submission.student.toString() !== user.userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }

      // Validate input
      const validation = submissionSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json(
          { error: "Invalid input", details: validation.error.format() },
          { status: 400 },
        );
      }

      // Update answer
      submission.answer = validation.data.answer;
      submission.status = "submitted";
      submission.submittedAt = new Date();

      // Clear previous AI feedback since answer changed
      submission.aiFeedback = undefined;

      await submission.save();

      // Get task to regenerate AI feedback
      const task = await Task.findById(submission.task);
      if (task) {
        // Regenerate AI feedback
        await generateAIFeedback(submission, task);
      }
    } else if (user.role === "instructor") {
      // Instructor can add manual feedback/override AI feedback
      const task = await Task.findById(submission.task);
      if (!task || task.instructor.toString() !== user.userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }

      // Validate instructor feedback input
      const { feedback, score, grade } = body;

      if (feedback !== undefined || score !== undefined) {
        submission.aiFeedback = {
          feedback:
            feedback ||
            submission.aiFeedback?.feedback ||
            "No feedback provided",
          score: score !== undefined ? score : submission.aiFeedback?.score,
          suggestions: submission.aiFeedback?.suggestions || [],
          evaluatedAt: new Date(),
        };
        submission.status = "evaluated";
        await submission.save();
      }
    }

    const populatedSubmission = await Submission.findById(submission._id)
      .populate("task")
      .populate("student", "name email");

    return NextResponse.json(populatedSubmission);
  } catch (error) {
    console.error("Error updating submission:", error);
    return NextResponse.json(
      { error: "Failed to update submission" },
      { status: 500 },
    );
  }
}

// DELETE: Delete a submission
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: "Invalid submission ID" },
        { status: 400 },
      );
    }

    const submission = await Submission.findById(params.id);
    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 },
      );
    }

    // Check permissions
    if (user.role === "student") {
      // Student can only delete their own submissions
      if (submission.student.toString() !== user.userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    } else if (user.role === "instructor") {
      // Instructor can delete submissions for their tasks
      const task = await Task.findById(submission.task);
      if (!task || task.instructor.toString() !== user.userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    } else {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await Submission.findByIdAndDelete(params.id);

    return NextResponse.json({ message: "Submission deleted successfully" });
  } catch (error) {
    console.error("Error deleting submission:", error);
    return NextResponse.json(
      { error: "Failed to delete submission" },
      { status: 500 },
    );
  }
}


async function generateAIFeedback(submission: any, task: any) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      console.log("OpenAI API key not available, skipping AI feedback");
      return;
    }

    const prompt = `
You are an educational AI assistant.

Evaluate the student's answer strictly but fairly.

Task Title: ${task.title}
Task Question: ${task.question}
Maximum Points: ${task.points}

Student Answer:
${submission.answer}

Return ONLY valid JSON in this exact format:
{
  "score": number,
  "feedback": "detailed feedback",
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3"]
}
`;

    const aiResponse = await generateText({
      model: openai("gpt-3.5-turbo"), // ✅ FREE model
      prompt,
      temperature: 0.6,
      maxTokens: 400,
    });

    console.log("AI raw response:", aiResponse.text);

    let aiFeedback: any;

    try {
      aiFeedback = JSON.parse(aiResponse.text);
    } catch {
      aiFeedback = {
        score: Math.floor(task.points * 0.6),
        feedback:
          "The answer shows some understanding, but important points are missing or unclear.",
        suggestions: [
          "Address all parts of the question",
          "Explain concepts more clearly",
          "Add relevant examples",
        ],
      };
    }

    // Clamp score safely
    aiFeedback.score = Math.max(
      0,
      Math.min(task.points, aiFeedback.score),
    );

    submission.aiFeedback = {
      feedback: aiFeedback.feedback,
      score: aiFeedback.score,
      suggestions: aiFeedback.suggestions,
      evaluatedAt: new Date(),
    };

    submission.status = "evaluated";
    await submission.save();

    console.log("AI feedback generated:", submission._id);
  } catch (error) {
    console.error("AI feedback error:", error);
    submission.status = "submitted";
    await submission.save();
  }
}
