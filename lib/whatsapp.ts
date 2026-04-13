import axios, { AxiosError } from 'axios';

export async function sendWhatsApp(to: string, text: string) {
  try {
    await axios.post(
      `https://graph.facebook.com/v20.0/${process.env.PHONE_NUMBER_ID}/messages`,
      { messaging_product: 'whatsapp', to, type: 'text', text: { body: text } },
      { headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' } }
    );
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    const responseData = err instanceof axios.AxiosError ? (err as AxiosError).response?.data : undefined;
    console.error('WhatsApp Send Error:', responseData || errorMessage);
  }
}