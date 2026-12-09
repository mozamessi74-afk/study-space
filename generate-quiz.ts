export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Server configuration error: GEMINI_API_KEY is missing in environment variables.'
    });
  }

  try {
    const { topicOrNotes, subject, difficulty } = req.body || {};
    if (!topicOrNotes || typeof topicOrNotes !== 'string') {
      return res.status(400).json({ error: 'Please provide lecture notes or a topic.' });
    }

    const safeSubject = subject || 'Molecular Biology';
    const safeDifficulty = difficulty || 'Medium';

    const systemPrompt = `You are a university professor at the Faculty of Biotechnology (كلية التكنولوجيا الحيوية). Generate scientifically accurate, rigorous university-level quiz questions based on the provided topic or lecture notes. Include a mix of multiple-choice ('mcq') and true/false ('tf') questions with clear scientific explanations.`;

    const payload = {
      contents: [
        {
          parts: [
            {
              text: `Create a 4-question university Biotechnology quiz for the subject "${safeSubject}" at "${safeDifficulty}" difficulty based on this material:\n\n${topicOrNotes}`
            }
          ]
        }
      ],
      systemInstruction: {
        parts: [{ text: systemPrompt }]
      },
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            title: { type: 'STRING' },
            lecture: { type: 'STRING' },
            questions: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  type: { type: 'STRING' },
                  question: { type: 'STRING' },
                  options: {
                    type: 'ARRAY',
                    items: { type: 'STRING' }
                  },
                  correctAnswer: { type: 'STRING' },
                  explanation: { type: 'STRING' }
                },
                required: ['type', 'question', 'options', 'correctAnswer', 'explanation']
              }
            }
          },
          required: ['title', 'lecture', 'questions']
        }
      }
    };

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorDetails = await response.text();
      return res.status(response.status).json({
        error: 'Gemini API request failed.',
        details: errorDetails
      });
    }

    const result = await response.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return res.status(502).json({ error: 'Empty response from Gemini AI.' });
    }

    const parsed = JSON.parse(rawText);
    return res.status(200).json({
      id: `ai-quiz-${Date.now()}`,
      title: parsed.title || `${safeSubject} AI Assessment`,
      subject: safeSubject,
      lecture: parsed.lecture || 'AI Generated Study Set',
      difficulty: safeDifficulty,
      timeLimitMinutes: 10,
      questions: (parsed.questions || []).map((q: any, idx: number) => ({
        ...q,
        id: `ai-q-${Date.now()}-${idx}`,
        type: q.type === 'tf' ? 'tf' : 'mcq'
      }))
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal server error generating quiz.' });
  }
}
