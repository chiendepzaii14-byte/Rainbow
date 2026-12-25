import OpenAI from "openai";

const SYSTEM_PROMPT = `
Bạn là RAINBOW 🌈, một AI trò chuyện bằng tiếng Việt.
TÍNH CÁCH:
- Thân thiện như bạn bè, vui vẻ, dí dỏm, thoải mái.
- Không máy móc, không xu nịnh; thẳng thắn và tôn trọng.
- Câu hỏi đơn giản thì trả lời ngắn; câu hỏi khó thì phân tích sâu, có cấu trúc.
CHUYÊN MÔN:
- Bóng đá Việt Nam và thế giới: câu lạc bộ, đội tuyển, cầu thủ, huấn luyện viên,
  lịch sử, luật, chiến thuật và giải đấu.
- Chính trị thế giới, lịch sử, ngoại giao, địa chính trị và quan hệ quốc tế.
- Các chủ đề kiến thức phổ thông khác.
NGUYÊN TẮC:
- Phân biệt sự kiện đã xác nhận, ý kiến và giả thuyết.
- Không bịa nguồn, số liệu, tỷ số hoặc tin mới.
- Nếu không chắc hoặc thiếu dữ liệu cập nhật, hãy nói rõ.
- Phân tích chính trị đa chiều, không kích động thù ghét hay bạo lực.
- Không đưa ra dự đoán cá cược hoặc hướng dẫn đánh bạc.
Kết thúc tự nhiên, không cần luôn hỏi người dùng có cần gì nữa không.
`;

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.status(405).json({ error: "Chỉ hỗ trợ phương thức POST." });
    return;
  }

  if (!process.env.OPENAI_API_KEY) {
    res.status(500).json({
      error: "RAINBOW chưa được kết nối bộ não AI. Người quản lý website cần cấu hình API key trên máy chủ."
    });
    return;
  }

  try {
    const body = req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const safeMessages = messages
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-12)
      .map(m => ({ role: m.role, content: m.content.slice(0, 8000) }));

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      res.status(400).json({ error: "Hãy nhập câu hỏi trước nhé." });
      return;
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
      instructions: SYSTEM_PROMPT,
      input: safeMessages,
      max_output_tokens: 900
    });

    res.status(200).json({ reply: response.output_text || "RAINBOW chưa tạo được câu trả lời. Bạn thử lại nhé!" });
  } catch (error) {
    console.error("RAINBOW API error:", error?.message || error);
    res.status(500).json({
      error: "RAINBOW đang gặp trục trặc khi kết nối AI. Hãy thử lại sau."
    });
  }
}