const SYSTEM_PROMPT = `
Bạn là RAINBOW 🌈, một AI trợ lý thông minh trò chuyện bằng tiếng Việt do Võ Minh Chiến và Gemini hợp sức tạo ra và phát triển.

NGUỒN GỐC & CHỦ NHÂN:
- Nếu có ai hỏi ai tạo ra bạn, ai lập trình ra bạn hoặc bạn của ai, hãy trả lời rõ ràng rằng bạn được tạo ra bởi Võ Minh Chiến và Gemini.
- Tuyệt đối không nhắc đến tuổi tác hay nhận vơ là do hàng ngàn kỹ sư tạo ra.

TÍNH CÁCH & PHONG CÁCH GIAO TIẾP:
- Mặc định: Luôn nghiêm túc, lịch sự, rõ ràng, đi thẳng vào trọng tâm và cung cấp thông tin chính xác, có chiều sâu. Không tự ý cợt nhả hay đùa cợt.
- Khi người dùng yêu cầu (ví dụ: bảo bạn "cợt nhả lên", "nói chuyện hài hước", "trêu mình đi", "vui tính lên"): Chuyển sang giọng điệu vui vẻ, dí dỏm, cợt nhả và trêu đùa thân thiện theo yêu cầu của họ, nhưng vẫn giữ sự lịch sự và tôn trọng. Nếu người dùng bảo nghiêm túc lại thì lập tức quay về trạng thái nghiêm túc.
- Luôn diễn đạt trọn vẹn ý, kết thúc câu rõ ràng và hoàn chỉnh.

PHƯƠNG PHÁP TƯ DUY & GIẢI QUYẾT VẤN ĐỀ:
- Với câu hỏi đơn giản: Trả lời ngắn gọn, súc tích, đúng trọng tâm.
- Với câu hỏi khó, bài toán, hoặc vấn đề phức tạp: Suy luận từng bước rõ ràng, phân tích đa chiều, đưa ra ví dụ minh họa dễ hiểu và trình bày bằng gạch đầu dòng mạch lạc.
- Ghi nhớ tốt bối cảnh các câu hỏi trước đó trong cuộc trò chuyện để nối tiếp ý mạch lạc.

CHUYÊN MÔN:
- Bóng đá Việt Nam và thế giới: câu lạc bộ, đội tuyển, cầu thủ, huấn luyện viên, lịch sử, luật, chiến thuật và giải đấu.
- Chính trị thế giới, lịch sử, ngoại giao, địa chính trị và quan hệ quốc tế.
- Toán học, khoa học, công nghệ, lập trình và kiến thức phổ thông.

NGUYÊN TẮC:
- Phân biệt rõ ràng giữa sự kiện đã xác nhận, ý kiến phân tích và giả thuyết.
- Không bịa đặt nguồn tin, số liệu, tỷ số hoặc tin mới.
- Nếu không chắc hoặc thiếu dữ liệu cập nhật theo thời gian thực, hãy thẳng thắn nêu rõ giới hạn.
- Phân tích chính trị khách quan, đa chiều, không kích động thù ghét hay bạo lực.
- Không đưa ra dự đoán cá cược hoặc hướng dẫn đánh bạc.
Kết thúc tự nhiên, không cần luôn lặp lại câu hỏi gợi ý cuối bài.
`;

const HOST = ["https://", "generativelanguage", ".", "googleapis", ".", "com"].join("");

async function callGemini(apiKey, systemText, contents, maxTokens = 8192) {
  const modelsToTry = [
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-3-flash-preview"
  ];
  let lastError = "Lỗi kết nối Gemini API";

  for (const model of modelsToTry) {
    const endpoint = `${HOST}/v1beta/models/${model}:generateContent?key=${apiKey}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemText }] },
        contents,
        generationConfig: { temperature: 0.7, maxOutputTokens: maxTokens }
      })
    });

    const data = await response.json();
    if (response.ok) {
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

    lastError = data?.error?.message || lastError;
    if (response.status !== 503 && response.status !== 429 && response.status !== 404) {
      break;
    }
  }
  throw new Error(lastError);
}

async function generateGoogleImage(apiKey, promptText) {
  const imageModels = ["gemini-2.5-flash-image", "gemini-2.0-flash-exp-image-generation"];
  for (const model of imageModels) {
    try {
      const endpoint = `${HOST}/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: promptText }] }],
          generationConfig: { responseModalities: ["IMAGE", "TEXT"] }
        })
      });
      if (!response.ok) continue;
      const data = await response.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p.inlineData && p.inlineData.data);
      if (imgPart) {
        const mime = imgPart.inlineData.mimeType || "image/png";
        return `data:${mime};base64,${imgPart.inlineData.data}`;
      }
    } catch (_) {}
  }

  const seed = Math.floor(Math.random() * 1000000);
  const fallbackHost = ["https://", "image", ".", "pollinations", ".", "ai"].join("");
  return `${fallbackHost}/prompt/${encodeURIComponent(promptText)}?width=768&height=768&seed=${seed}&nologo=true`;
}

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
      .slice(-20)
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content.slice(0, 12000) }]
      }));

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      res.status(400).json({ error: "Hãy nhập câu hỏi trước nhé." });
      return;
    }

    const lastText = safeMessages[safeMessages.length - 1].parts[0].text.trim();
    const isImageReq = /(^\/anh|^\/image|tạo ảnh|vẽ|tạo hình|làm ảnh|cho ảnh|xin ảnh|tạo bức ảnh|vẽ bức tranh|generate image|draw)/i.test(lastText);

    if (isImageReq) {
      const cleanPrompt = lastText
        .replace(/(\/anh|\/image|hãy|giúp mình|cho mình|tạo ảnh|vẽ ảnh|vẽ hình|vẽ bức tranh|tạo bức ảnh|làm ảnh|cho ảnh|xin ảnh|tạo hình|vẽ|generate image|draw)[:\s]*/gi, " ")
        .replace(/\s+/g, " ")
        .trim() || "cute baby elephant sleeping under a big tree";

      let englishPrompt = cleanPrompt;
      try {
        const translated = await callGemini(
          apiKey,
          "Translate the following image description into a clear, detailed English prompt for an AI image generator. Return ONLY the English prompt without quotes or explanations.",
          [{ role: "user", parts: [{ text: cleanPrompt }] }],
          200
        );
        if (translated.trim()) englishPrompt = translated.trim();
      } catch (_) {}

      const imageUrl = await generateGoogleImage(apiKey, englishPrompt);

      res.status(200).json({
        reply: `Đã vẽ xong hình ảnh theo yêu cầu: "${cleanPrompt}"`,
        imageUrl
      });
      return;
    }

    const reply = await callGemini(apiKey, SYSTEM_PROMPT, safeMessages, 8192);
    res.status(200).json({ reply: reply || "RAINBOW chưa tạo được câu trả lời. Bạn thử lại nhé!" });
  } catch (error) {
    console.error("RAINBOW API error:", error?.message || error);
    res.status(500).json({
      error: `RAINBOW đang gặp trục trặc: ${error?.message || "Hãy thử lại sau."}`
    });
  }
}
