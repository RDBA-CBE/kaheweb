import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const phone = String(body?.phone || "").trim();
    const subject = String(body?.subject || "").trim();
    const message = String(body?.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email and message are required" },
        { status: 400 }
      );
    }

    const enquiry = {
      id: `ENQ-${Date.now()}`,
      name,
      email,
      phone,
      subject: subject || "General Enquiry",
      message,
      createdAt: new Date().toISOString(),
    };

    try {
      const dir = path.join(process.cwd(), "data", "chatbot");
      const file = path.join(dir, "enquiries.json");

      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      let existing = [];
      if (fs.existsSync(file)) {
        try {
          existing = JSON.parse(fs.readFileSync(file, "utf8"));
          if (!Array.isArray(existing)) existing = [];
        } catch {
          existing = [];
        }
      }

      existing.unshift(enquiry);
      fs.writeFileSync(file, JSON.stringify(existing, null, 2));
    } catch {
      // Read-only filesystem (e.g. serverless deploy) — still return success summary
    }

    return NextResponse.json({
      success: true,
      enquiry,
      summary: {
        title: "Enquiry submitted",
        body: [
          `Enquiry ID: ${enquiry.id}`,
          `Name: ${enquiry.name}`,
          `Email: ${enquiry.email}`,
          phone ? `Phone: ${enquiry.phone}` : null,
          `Subject: ${enquiry.subject}`,
          `Message: ${enquiry.message}`,
          `Submitted at: ${new Date(enquiry.createdAt).toLocaleString()}`,
        ]
          .filter(Boolean)
          .join("\n"),
      },
    });
  } catch (error) {
    console.error("Enquiry API error:", error);
    return NextResponse.json(
      { error: "Failed to save enquiry" },
      { status: 500 }
    );
  }
}
