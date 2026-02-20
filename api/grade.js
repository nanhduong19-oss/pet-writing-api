export default async function handler(req, res) {
  // Cấu hình CORS để web của bạn có thể gọi được API này
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // Xử lý request OPTIONS (trình duyệt tự động kiểm tra trước khi gửi POST)
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Chặn các request không phải POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { userPrompt, systemPrompt } = req.body;
  const apiKey = process.env.GEMINI_API_KEY; // Lấy Key bí mật từ Vercel

  if (!apiKey) {
    return res.status(500).json({ error: 'Thiếu GEMINI_API_KEY trên Vercel.' });
  }

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: userPrompt }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
        return res.status(response.status).json({ error: data.error?.message || 'Lỗi từ Gemini' });
    }

    res.status(200).json(data);
  } catch (error) {
    console.error('Lỗi server:', error);
    res.status(500).json({ error: 'Lỗi Internal Server' });
  }
}
