import { NextRequest, NextResponse } from 'next/server';
import { sendWhatsApp } from '@/lib/whatsapp';
import { getSupportReply } from '@/lib/ai';
import { websiteContext } from '@/app/api/train/route';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse('Forbidden', { status: 403 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages = body.entry?.[0]?.changes?.[0]?.value?.messages;
    if (!messages?.length) return new NextResponse('OK', { status: 200 });

    for (const msg of messages) {
      if (msg.type !== 'text') continue;
      const sender = msg.from;
      const text = msg.text.body;
      const lower = text.toLowerCase();

      // 1️⃣ Payment/Order guidance
      if (lower.includes('pay') || lower.includes('order') || lower.includes('checkout')) {
        await sendWhatsApp(sender, 
          `To complete your order:\n1. Reply with your full name\n2. List items\n3. Preferred payment method\nWe'll send payment details next.`
        );
        continue;
      }

      // 2️⃣ Forward confirmations to owner
      if (lower.includes('confirm') || lower.includes('paid') || lower.includes('receipt')) {
        await sendWhatsApp(process.env.OWNER_PHONE!, 
          `📦 Order Update from +${sender}:\n"${text}"\nPlease verify & process.`
        );
        await sendWhatsApp(sender, '✅ Received! Our team will review and contact you shortly.');
        continue;
      }

      // 3️⃣ AI Support Reply
      const reply = await getSupportReply(text, websiteContext);
      await sendWhatsApp(sender, reply);
    }

    return new NextResponse('OK', { status: 200 });
  } catch (err) {
    console.error('Webhook Error:', err);
    return new NextResponse('Server Error', { status: 500 });
  }
}