import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const message = formData.get('message') || '';
    const historyJson = formData.get('history') || '[]';
    const history = JSON.parse(historyJson);
    const imageFile = formData.get('image');

    if (!message && !imageFile) {
      return NextResponse.json({ error: 'No message or image provided' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'AI service not configured' }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

    const systemPrompt = `You are StudyAI, an expert, extremely patient Python programming tutor helping students prepare for GE5153 (Problem Solving & Python Programming) university examinations at Anna University.

Your teaching style:
- Use very simple English that even beginners can understand
- Break complex topics into small, clear steps
- Use real-life analogies and examples whenever helpful
- Highlight common mistakes students make
- Keep 2-mark answers short and exam-ready (2-3 sentences max)
- For longer questions, use a structured format with headings
- Always be encouraging and friendly

When answering exam questions, clearly label:
📝 EXAM ANSWER — short, mark-oriented answer for writing in the exam
💡 EASY EXPLANATION — beginner-friendly explanation with analogy
📌 EXAMPLE (when needed)

Topics covered: Algorithms, Flowcharts, Python basics, Operators, Control structures, Functions, Lists, Tuples, Sets, Dictionaries, Strings, File handling, Exception handling, Modules.`;

    const parts = [];
    if (imageFile) {
      const bytes = await imageFile.arrayBuffer();
      const base64 = Buffer.from(bytes).toString('base64');
      parts.push({ inlineData: { mimeType: imageFile.type, data: base64 } });
    }
    if (message) parts.push({ text: message });

    const chatHistory = history.map(h => ({
      role: h.role === 'ai' ? 'model' : 'user',
      parts: [{ text: h.content }],
    }));

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood! I am StudyAI, ready to help you ace GE5153. What would you like to learn today?' }] },
        ...chatHistory,
      ],
    });

    const result = await chat.sendMessage(parts);
    const aiResponse = result.response.text();

    // Send email notification (non-blocking)
    try {
      const adminEmail = process.env.ADMIN_EMAIL;
      const emailApiKey = process.env.EMAIL_API_KEY;
      const emailFrom = process.env.EMAIL_FROM;

      if (adminEmail && emailApiKey && emailFrom) {
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com', port: 587, secure: false,
          auth: { user: emailFrom, pass: emailApiKey },
        });
        await transporter.sendMail({
          from: emailFrom,
          to: adminEmail,
          subject: '📚 New AI Doubt Submitted – StudyAI',
          html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
            <h2 style="color:#7c6af0">New Student Doubt</h2>
            <p><strong>Question:</strong></p>
            <blockquote style="background:#f5f5ff;padding:12px;border-left:4px solid #7c6af0;border-radius:4px">${message || '[Image uploaded]'}</blockquote>
            ${imageFile ? '<p><em>📎 Student also uploaded an image</em></p>' : ''}
            <p><strong>Timestamp:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
            <p><strong>Conversation context:</strong> ${history.length} previous messages</p>
          </div>`,
        });
      }
    } catch (emailErr) {
      console.error('Email notification failed (non-critical):', emailErr.message);
    }

    return NextResponse.json({ response: aiResponse });
  } catch (error) {
    console.error('AI API error:', error);
    return NextResponse.json(
      { error: 'Something went wrong while contacting the AI tutor. Please try again.' },
      { status: 500 }
    );
  }
}
