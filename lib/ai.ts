import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function getSupportReply(question: string, context: string): Promise<string> {
  if (!context) return 'Bot not trained yet. Please provide a website URL to the admin.';

  const res = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'system', content: `You are a customer support agent. Answer ONLY using this website content:\n\n${context}\n\nBe clear, polite, and concise. If unsure, say "Please contact our team for help."` },
      { role: 'user', content: question }
    ],
    temperature: 0.2,
  });

  return res.choices[0].message.content?.trim() || 'Sorry, I could not answer that.';
}