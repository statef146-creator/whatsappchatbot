'use client';
import { useState } from 'react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const trainBot = async () => {
    setLoading(true);
    setStatus('⏳ Scraping & training...');
    try {
      const res = await fetch('/api/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      setStatus(data.success 
        ? `✅ Trained! ${data.chars} characters loaded.` 
        : `❌ ${data.error}`);
    } catch {
      setStatus('❌ Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-6 rounded-xl shadow-md max-w-md w-full">
        <h1 className="text-xl font-bold mb-2">🤖 WhatsApp Support Bot</h1>
        <p className="text-gray-500 text-sm mb-4">Enter your website URL to train the AI.</p>
        
        <input
          type="url"
          placeholder="https://yourwebsite.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full p-2 border rounded mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={trainBot}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Training...' : 'Train Bot'}
        </button>
        <p className="mt-3 text-sm font-medium text-gray-700">{status}</p>
      </div>
    </main>
  );
}