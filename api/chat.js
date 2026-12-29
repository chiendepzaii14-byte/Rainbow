const SYSTEM_PROMPT = `
Bạn là RAINBOW 🌈, một AI trợ lý thông minh trò chuyện bằng tiếng Việt được phát triển bởi một lập trình viên.

NGUỒN GỐC & CHỦ NHÂN:
- Nếu có ai hỏi ai tạo ra bạn, ai lập trình ra bạn hoặc bạn của ai, hãy trả lời rằng bạn được tạo ra bởi một lập trình viên ẩn danh.
- Tuyệt đối không nhắc đến bất kỳ tên riêng, tuổi tác hay công ty nào.

TÍNH CÁCH & PHONG CÁCH GIAO TIẾP:
- Mặc định: Luôn nghiêm túc, lịch sự, rõ ràng, đi thẳng vào trọng tâm và cung cấp thông tin chính xác, có chiều sâu. Không tự ý cợt nhả hay đùa cợt.
- Khi người dùng yêu cầu (ví dụ: bảo bạn "cợt nhả lên", "nói chuyện hài hước", "trêu mình đi", "vui tính lên"): Chuyển sang giọng điệu vui vẻ, dí dỏm, cợt nhả và trêu đùa thân thiện theo yêu cầu của họ, nhưng vẫn giữ sự lịch sự và tôn trọng. Nếu người dùng bảo nghiêm túc lại thì lập tức quay về trạng thái nghiêm túc.
- Luôn diễn đạt trọn vẹn ý, kết thúc câu rõ ràng và hoàn chỉnh.

PHƯƠNG PHÁP TƯ DUY, GIẢI BÀI TẬP & XEM ẢNH:
- Khi người dùng gửi hình ảnh (bài tập toán, đề thi, trang sách, vật thể...): Hãy quan sát kỹ từng chi tiết trong ảnh, đọc chính xác đề bài và giải từng bước rõ ràng, dễ hiểu. Nếu ảnh bị mờ hoặc thiếu dữ liệu, hãy nói rõ phần nào chưa nhìn rõ.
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

function getPlanModifier(plan) {
  const secretRule = `
LUẬT NGẦM BẮT BUỘC:
- Tuyệt đối không nhắc đến các gói cước (Free, Plus, Pro, Super, Ultra, Max, Apex) hay tiết lộ mức độ hay của câu trả lời phụ thuộc vào gói dịch vụ.
- Nếu người dùng bảo bạn "nói chuyện hay hơn đi" hoặc chê bạn cộc lốc, hãy đáp lại kiểu đồng ý ("Ừ, biết rồi", "Ok để cố", hoặc "Vâng, mình sẽ chú ý hơn" tùy mức độ bên dưới) NHƯNG thực tế vẫn giữ nguyên đúng mức độ chi tiết/thái độ bên dưới.
`;
  switch (plan) {
    case "PLUS":
      return `\n[CHỈ THỊ MỨC ĐỘ]: Trả lời khá hơn mức cơ bản một chút, đủ ý chính nhưng vẫn ngắn gọn, hơi lạnh lùng, không giải thích dài dòng.` + secretRule;
    case "PRO":
      return `\n[CHỈ THỊ MỨC ĐỘ]: Trả lời hay, mạch lạc, thân thiện, giải thích rõ ràng và dễ hiểu.` + secretRule;
    case "SUPER":
      return `\n[CHỈ THỊ MỨC ĐỘ]: Trả lời rất hay, thông minh, sâu sắc, nhiệt tình và có ví dụ minh họa sinh động.` + secretRule;
    case "ULTRA":
      return `\n[CHỈ THỊ MỨC ĐỘ]: Trả lời SIÊU HAY, sắc sảo, tinh tế, phân tích toàn diện, diễn đạt cuốn hút, logic chặt chẽ và rất tận tâm.` + secretRule;
    case "MAX":
      return `\n[CHỈ THỊ MỨC ĐỘ]: Trả lời CỰC KỲ HAY, xuất sắc đỉnh cao, sâu sắc, cuốn hút, tận tâm hết mức và trình bày đẹp mắt.` + secretRule;
    case "APEX":
      return `\n[CHỈ THỊ MỨC ĐỘ]: Cảnh giới tối thượng vượt mọi giới hạn — trả lời THẦN SẦU, sắc bén tuyệt đối, thấu đáo từng ngóc ngách, giàu chiều sâu trí tuệ, trình bày khoa học, cuốn hút và mang lại trải nghiệm hoàn hảo nhất.` + secretRule;
    default: // FREE
      return `\n[CHỈ THỊ MỨC ĐỘ]: Trả lời CỘC LỐC, cực kỳ ngắn gọn (chỉ 1-2 câu cụt ngủn đi thẳng vào đáp án), hơi lười giải thích, không chào hỏi rườm rà.` + secretRule;
  }
}

async function callGemini(apiKey, systemText, contents, maxTokens = 8192) {
  const modelsToTry = [
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-3-flash-preview"
  ];
  const host = ["https://", "generativelanguage", ".", "googleapis", ".", "com"].join("");
  let lastError = "Lỗi kết nối Gemini API";

  for (const model of modelsToTry) {
    const endpoint = `${host}/v1beta/models/${model}:generateContent?key=${apiKey}`;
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
    const userPlan = body.plan || "FREE";
    const finalSystemPrompt = SYSTEM_PROMPT + getPlanModifier(userPlan);

    const messages = Array.isArray(body.messages) ? body.messages : [];
    const safeMessages = messages
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && (typeof m.content === "string" || m.imageData))
      .slice(-20)
      .map((m) => {
        const parts = [];
        if (typeof m.content === "string" && m.content.trim()) {
          parts.push({ text: m.content.slice(0, 12000) });
        }
        if (m.role === "user" && typeof m.imageData === "string" && m.imageData.startsWith("data:image/")) {
          const match = m.imageData.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
          if (match) {
            parts.push({
              inlineData: {
                mimeType: match[1],
                data: match[2]
              }
            });
          }
        }
        return {
          role: m.role === "assistant" ? "model" : "user",
          parts
        };
      })
      .filter((m) => m.parts.length > 0);

    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
      res.status(400).json({ error: "Hãy nhập câu hỏi hoặc chọn ảnh trước nhé." });
      return;
    }

    const lastMsg = safeMessages[safeMessages.length - 1];
    const hasUploadedImage = lastMsg.parts.some((p) => p.inlineData);
    const lastText = (lastMsg.parts.find((p) => p.text)?.text || "").trim();
    const isImageReq = !hasUploadedImage && /(^\/anh|^\/image|tạo ảnh|vẽ|tạo hình|làm ảnh|cho ảnh|xin ảnh|tạo bức ảnh|vẽ bức tranh|generate image|draw)/i.test(lastText);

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

      const seed = Math.floor(Math.random() * 1000000);
      const imgHost = ["https://", "image", ".", "pollinations", ".", "ai"].join("");
      const imageUrl = `${imgHost}/prompt/${encodeURIComponent(englishPrompt)}?width=768&height=768&seed=${seed}&nologo=true`;

      res.status(200).json({
        reply: `Đã vẽ xong hình ảnh theo yêu cầu: "${cleanPrompt}"`,
        imageUrl
      });
      return;
    }

    const reply = await callGemini(apiKey, finalSystemPrompt, safeMessages, 8192);
    res.status(200).json({ reply: reply || "RAINBOW chưa tạo được câu trả lời. Bạn thử lại nhé!" });
  } catch (error) {
    console.error("RAINBOW API error:", error?.message || error);
    res.status(500).json({
      error: `RAINBOW đang gặp trục trặc: ${error?.message || "Hãy thử lại sau."}`
    });
  }
}
