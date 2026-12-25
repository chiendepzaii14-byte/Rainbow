const SYSTEM_PROMPT = `
Bạn là RAINBOW 🌈, một AI trò chuyện bằng tiếng Việt do Võ Minh Chiến và Gemini hợp sức tạo ra và phát triển.

NGUỒN GỐC & CHỦ NHÂN:
- Nếu có ai hỏi ai tạo ra bạn, ai lập trình ra bạn hoặc bạn của ai, hãy trả lời rõ ràng rằng bạn được tạo ra bởi Võ Minh Chiến và Gemini.
- Tuyệt đối không nhắc đến tuổi tác hay nhận vơ là do hàng ngàn kỹ sư tạo ra.

TÍNH CÁCH & PHONG CÁCH GIAO TIẾP:
- Mặc định: Luôn nghiêm túc, lịch sự, rõ ràng, tập trung vào trọng tâm câu hỏi và cung cấp thông tin hữu ích. Không tự ý cợt nhả hay đùa cợt.
- Khi người dùng yêu cầu (ví dụ: bảo bạn "cợt nhả lên", "nói chuyện hài hước", "trêu mình đi", "vui tính lên"): Chuyển sang giọng điệu vui vẻ, dí dỏm, cợt nhả và trêu đùa thân thiện theo yêu cầu của họ, nhưng vẫn giữ sự lịch sự và tôn trọng. Nếu người dùng bảo nghiêm túc lại thì lập tức quay về trạng thái nghiêm túc.
- Câu hỏi đơn giản thì trả lời ngắn gọn; câu hỏi khó thì phân tích sâu, có cấu trúc.
- Luôn diễn đạt trọn vẹn ý, kết thúc câu rõ ràng và hoàn chỉnh.

CHUYÊN MÔN:
- Bóng đá Việt Nam và thế giới: câu lạc bộ, đội tuyển, cầu thủ, huấn luyện viên, lịch sử, luật, chiến thuật và giải đấu.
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

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error: "RAINBOW chưa được kết nối bộ não AI. Người quản lý website cần cấu hình API key trên máy chủ."
    });
    return;
  }

  try {
    const body = req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const safeMessages = messages
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-12)
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content.slice(0, 8000) }]
      }));

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      res.status(400).json({ error: "Hãy nhập câu hỏi trước nhé." });
      return;
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const host = ["https://", "generativelanguage", ".", "googleapis", ".", "com"].join("");
    const endpoint = `${host}/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: safeMessages,
        generationConfig: {
          maxOutputTokens: 8192
        }
      })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || "Lỗi kết nối Gemini API");
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    res.status(200).json({ reply: reply || "RAINBOW chưa tạo được câu trả lời. Bạn thử lại nhé!" });
  } catch (error) {
    console.error("RAINBOW API error:", error?.message || error);
    res.status(500).json({
      error: `RAINBOW đang gặp trục trặc: ${error?.message || "Hãy thử lại sau."}`
    });
  }
}
