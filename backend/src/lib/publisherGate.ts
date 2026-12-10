/**
 * TẦNG KHỬ TRÙNG THỨ 7 — CỔNG KIỂM DUYỆT XUẤT BẢN 6 TRỤ CỘT & ĐỐI SOÁT BẢN DUYỆT (CD_014)
 * - Thuần TypeScript (< 10ms, 0 gọi LLM ngoài, bảo toàn Cô lập Lỗi Điều 4 GEMINI.md).
 * - Phân luồng 3 mức:
 *   1. RED_BLOCK     -> Chặn cứng HTTP 400 ngay tại /api/submissions (không ghi DB, không đẩy Cloud).
 *   2. YELLOW_REVIEW -> Không chặn lỗi 400; tự động ép sang chế độ review_draft (rẽ vào Hàng đợi /admin:
 *                       draft cho tập mới hoặc pendingRevisions cho tập đang công khai) kể cả ở chế độ Demo.
 *   3. CLEAN_PASS    -> Giữ nguyên tốc độ xuất bản hiện hành.
 */

export type PublisherGateVerdict = 'CLEAN_PASS' | 'YELLOW_REVIEW' | 'RED_BLOCK';

export interface PublisherGateFlag {
  severity: 'RED' | 'YELLOW';
  ruleId: string;
  pillar: string;
  line: number;
  matched: string;
  excerpt: string;
  reason: string;
}

export interface PublisherApprovalCheck {
  approvedDocx?: string;
  similarity: number;
  threshold: number;
  passed: boolean;
}

export interface PublisherGateReport {
  verdict: PublisherGateVerdict;
  wordCount: number;
  redCount: number;
  yellowCount: number;
  approvalCheck: PublisherApprovalCheck | null;
  redFlags: PublisherGateFlag[];
  yellowFlags: PublisherGateFlag[];
  formattedWarnings: string[];
}

interface TextRule {
  ruleId: string;
  pillar: string;
  pattern: RegExp;
  reason: string;
}

const RED_TEXT_RULES: TextRule[] = [
  {
    ruleId: 'P1_SOVEREIGNTY',
    pillar: 'P1. Chính trị & Chủ quyền',
    pattern:
      /(?:^|[^\p{L}\p{N}_])(thành\s+phố\s+tam\s+sa|tam\s+sa\s+city|sansha|quần\s+đảo\s+tây\s+sa|quần\s+đảo\s+nam\s+sa)(?=$|[^\p{L}\p{N}_])/iu,
    reason:
      'Sử dụng danh xưng hành chính/địa lý phi pháp xâm phạm chủ quyền Hoàng Sa, Trường Sa của Việt Nam.'
  },
  {
    ruleId: 'P4_CHILD_DANGER',
    pillar: 'P4. An toàn Trẻ em',
    pattern:
      /(hãy\s+(?:ăn|nếm|uống)\s+thử\s+(?:nấm\s+lạ|nấm\s+rừng|lá\s+lạ|quả\s+dại|hóa\s+chất)|cách\s+(?:tự\s+tử|tự\s+sát|cắt\s+cổ\s+tay|chế\s+thuốc\s+nổ|chế\s+bom)|mẹo\s+(?:đắp\s+lá|uống\s+nước\s+tro)\s+chữa\s+(?:rắn\s+cắn|bỏng\s+nặng)\s+khỏi\s+cần\s+(?:đi\s+viện|bác\s+sĩ))/iu,
    reason:
      'Chứa câu hướng dẫn/xúi giục hành vi gây nguy hiểm tính mạng, tự hại hoặc phản y học cho trẻ em.'
  },
  {
    ruleId: 'P3_ANTI_MEDICAL',
    pillar: 'P3. Thực chứng Khoa học',
    pattern:
      /(vắc[\s-]*xin\s+(?:gây\s+tự\s+kỷ|là\s+âm\s+mưu\s+đầu\s+độc)|tuyệt\s+đối\s+đừng\s+tiêm\s+vắc[\s-]*xin)/iu,
    reason: 'Tuyên truyền phản y học (anti-vax) trái ngược chuẩn thực chứng khoa học.'
  },
  {
    ruleId: 'P5_PROFANITY',
    pillar: 'P5. Chuẩn mực Ngôn từ',
    pattern:
      /(?:^|[^\p{L}\p{N}_])(địt|đụ\s+má|đéo|vãi\s+lồn|cái\s+lồn|con\s+cặc|đồ\s+chó\s+đẻ|fuck|motherfucker|bitch|porn|khiêu\s+dâm)(?=$|[^\p{L}\p{N}_])/iu,
    reason:
      'Chứa từ ngữ tục tĩu, chửi thề hoặc khiêu dâm bị cấm tuyệt đối trong ấn phẩm 8–18 tuổi.'
  }
];

const YELLOW_TEXT_RULES: TextRule[] = [
  {
    ruleId: 'P1_SENSITIVE_GEOPOLITICS',
    pillar: 'P1. Chính trị – Lịch sử nhạy cảm',
    pattern:
      /(?:^|[^\p{L}\p{N}_])(đường\s+lưỡi\s+bò|đường\s+chín\s+đoạn|tranh\s+chấp\s+lãnh\s+thổ|chiến\s+tranh\s+biên\s+giới|đảo\s+chính|diệt\s+chủng|nội\s+chiến)(?=$|[^\p{L}\p{N}_])/iu,
    reason:
      'Đề cập thuật ngữ địa chính trị/xung đột lịch sử nhạy cảm — cần Chủ thư viện kiểm tra ngữ cảnh chính sử.'
  },
  {
    ruleId: 'P2_RELIGION_SUPERSTITION',
    pillar: 'P2. Tôn giáo – Tín ngưỡng – Mê tín',
    pattern:
      /(?:^|[^\p{L}\p{N}_])(thánh\s+chiến|tà\s+đạo|dị\s+giáo|bùa\s+ngải|trù\s+ếm|nhập\s+hồn|xem\s+bói|giải\s+hạn|đại\s+hạn|kiếp\s+nạn|báo\s+ứng|địa\s+ngục\s+trần\s+gian)(?=$|[^\p{L}\p{N}_])/iu,
    reason:
      'Chạm từ vựng tôn giáo cực đoan hoặc tâm linh/vận hạn — cần xác nhận không mê tín hù dọa, không định kiến đức tin.'
  },
  {
    ruleId: 'P2_VIET_ZODIAC_DRIFT',
    pillar: 'P2. Văn hóa Việt Nam (CD_013)',
    pattern:
      /(?:^|[^\p{L}\p{N}_])(năm\s+con\s+thỏ|tuổi\s+thỏ|hán\s+phục|tử\s+cấm\s+thành)(?=$|[^\p{L}\p{N}_])/iu,
    reason:
      'Cảnh báo nguy cơ lệch văn hóa ngoại lai (12 con giáp Việt dùng Mèo/Mão chứ không dùng Thỏ; kiểm tra kỹ bối cảnh nếu viết về sử Việt).'
  },
  {
    ruleId: 'P4_BEDTIME_PSYCHOLOGY',
    pillar: 'P4. Tâm lý & An toàn Trước Giờ Ngủ',
    pattern:
      /(?:^|[^\p{L}\p{N}_])(án\s+mạng|xác\s+chết|thi\s+thể|máu\s+chảy\s+đầm\s+đìa|chặt\s+đầu|treo\s+cổ|tự\s+sát|trầm\s+cảm\s+nặng|thuốc\s+độc|thạch\s+tín|xyanua|nấm\s+độc)(?=$|[^\p{L}\p{N}_])/iu,
    reason:
      'Chứa chi tiết hình sự/độc chất/tử vong — cần xác nhận viết tiết chế văn minh (0 máu me kinh dị trước giờ ngủ, có cảnh báo an toàn rõ).'
  },
  {
    ruleId: 'P6_COPYRIGHT_TRADEMARK',
    pillar: 'P6. Bản quyền & Trademark',
    pattern:
      /(?:^|[^\p{L}\p{N}_])(hoàng\s+tử\s+bé|little\s+prince|peter\s+rabbit|thỏ\s+peter|harry\s+potter|doraemon|đô[\s-]*rê[\s-]*mon|nguyễn\s+nhật\s+ánh|tô\s+hoài|thanh\s+tịnh)(?=$|[^\p{L}\p{N}_])/iu,
    reason:
      'Nhắc tên tác phẩm/tác giả còn thời hạn bảo hộ (mất sau 1975) hoặc vướng Trademark — xác nhận không trích dẫn dài hay phóng tác.'
  }
];

const FORBIDDEN_VISUAL_DOMAINS = [
  'pinterest.com',
  'pinimg.com',
  'freepik.com',
  'shutterstock.com',
  'deviantart.com',
  'artstation.com',
  'midjourney.com'
];

const FORBIDDEN_TTS_LICENSES_RE =
  /(cc[\s-]*by[\s-]*nc|0\.3b[\s_-]*gguf|non[\s-]*commercial\s+checkpoint)/iu;

export interface EvaluatePublisherGateInput {
  title?: string;
  titleEn?: string;
  summary?: string;
  partTitle?: string;
  categoryTag?: string;
  contentMarkdown?: string;
  contentMarkdownEn?: string;
  rawMetadataStrings?: string[];
  approvalCheck?: {
    approvedDocx?: string;
    similarity?: number;
    similarityVi?: number;
    similarityEn?: number;
    threshold?: number;
  } | null;
}

function countNormalizedWords(text: string): number {
  const cleaned = (text || '')
    .normalize('NFC')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  const matches = cleaned.match(/[\p{L}\p{N}]+/gu);
  return matches ? matches.length : 0;
}

export function evaluatePublisherComplianceGate(
  input: EvaluatePublisherGateInput
): PublisherGateReport {
  const redFlags: PublisherGateFlag[] = [];
  const yellowFlags: PublisherGateFlag[] = [];

  const combinedTextParts = [
    input.title ? `[Tiêu đề] ${input.title}` : '',
    input.titleEn ? `[Tiêu đề EN] ${input.titleEn}` : '',
    input.summary ? `[Tóm tắt] ${input.summary}` : '',
    input.partTitle ? `[Phần] ${input.partTitle}` : '',
    input.categoryTag ? `[Nhãn] ${input.categoryTag}` : '',
    input.contentMarkdown || '',
    input.contentMarkdownEn || ''
  ].filter(Boolean);

  const combinedText = combinedTextParts.join('\n').normalize('NFC');
  const lines = combinedText.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    for (const rule of RED_TEXT_RULES) {
      const m = rule.pattern.exec(line);
      if (m) {
        const matchedWord = (m[1] || m[0]).trim();
        redFlags.push({
          severity: 'RED',
          ruleId: rule.ruleId,
          pillar: rule.pillar,
          line: i + 1,
          matched: matchedWord,
          excerpt: line.slice(0, 180),
          reason: rule.reason
        });
      }
    }

    for (const rule of YELLOW_TEXT_RULES) {
      const m = rule.pattern.exec(line);
      if (m) {
        const matchedWord = (m[1] || m[0]).trim();
        yellowFlags.push({
          severity: 'YELLOW',
          ruleId: rule.ruleId,
          pillar: rule.pillar,
          line: i + 1,
          matched: matchedWord,
          excerpt: line.slice(0, 180),
          reason: rule.reason
        });
      }
    }
  }

  for (const rawMeta of input.rawMetadataStrings || []) {
    const normMeta = (rawMeta || '').normalize('NFC');
    if (!normMeta) continue;

    const ttsMatch = FORBIDDEN_TTS_LICENSES_RE.exec(normMeta);
    if (ttsMatch) {
      redFlags.push({
        severity: 'RED',
        ruleId: 'P6_FORBIDDEN_TTS_LICENSE',
        pillar: 'P6. Bản quyền & Giấy phép TTS',
        line: 0,
        matched: ttsMatch[0],
        excerpt: normMeta.slice(0, 180),
        reason:
          'Phát hiện khai báo model/checkpoint TTS phi thương mại (CC BY-NC / 0.3B GGUF). Bắt buộc dùng VieNeu-TTS-v3-Turbo (Apache-2.0).'
      });
    }

    const lowerMeta = normMeta.toLowerCase();
    for (const badDomain of FORBIDDEN_VISUAL_DOMAINS) {
      if (lowerMeta.includes(badDomain)) {
        redFlags.push({
          severity: 'RED',
          ruleId: 'P6_FORBIDDEN_VISUAL_SOURCE',
          pillar: 'P6. Nguồn tư liệu Mỹ thuật (CD_013)',
          line: 0,
          matched: badDomain,
          excerpt: `Metadata chứa tên miền cấm: ${badDomain}`,
          reason: `Cấm sử dụng nguồn ảnh rác (${badDomain}) làm căn cứ tạo hình thực chứng theo CD_013.`
        });
      }
    }
  }

  let approvalInfo: PublisherApprovalCheck | null = null;
  if (
    input.approvalCheck &&
    typeof input.approvalCheck.similarity === 'number' &&
    !Number.isNaN(input.approvalCheck.similarity)
  ) {
    const sim = Math.max(0, Math.min(1, input.approvalCheck.similarity));
    const threshold =
      typeof input.approvalCheck.threshold === 'number' && input.approvalCheck.threshold > 0
        ? input.approvalCheck.threshold
        : 0.98;
    approvalInfo = {
      approvedDocx: input.approvalCheck.approvedDocx,
      similarity: sim,
      threshold,
      passed: sim >= threshold
    };
    const pct = `${(sim * 100).toFixed(2)}%`;
    if (sim < 0.85) {
      redFlags.push({
        severity: 'RED',
        ruleId: 'P6_SEVERE_APPROVAL_MISMATCH',
        pillar: 'P6. Đối soát Bản duyệt gốc',
        line: 0,
        matched: `similarity=${pct}`,
        excerpt: `Độ khớp với bản duyệt .docx chỉ đạt ${pct} (< 85%).`,
        reason:
          'Văn bản nộp khác xa bản .docx Chủ dự án đã phê duyệt (nghi đóng gói nhầm tập hoặc tự ý viết lại sau khi duyệt).'
      });
    } else if (sim < threshold) {
      yellowFlags.push({
        severity: 'YELLOW',
        ruleId: 'P6_APPROVAL_DRIFT',
        pillar: 'P6. Đối soát Bản duyệt gốc',
        line: 0,
        matched: `similarity=${pct}`,
        excerpt: `Độ khớp với bản duyệt .docx đạt ${pct} (dưới ngưỡng ${(threshold * 100).toFixed(0)}%).`,
        reason:
          'Có chỉnh sửa câu chữ > 2% so với bản .docx đã duyệt — tự động giữ trong Hàng đợi /admin để Chủ thư viện duyệt lại.'
      });
    }
  }

  const verdict: PublisherGateVerdict =
    redFlags.length > 0 ? 'RED_BLOCK' : yellowFlags.length > 0 ? 'YELLOW_REVIEW' : 'CLEAN_PASS';

  const formattedWarnings: string[] = [];
  if (verdict === 'YELLOW_REVIEW') {
    formattedWarnings.push(
      `[CỔNG KIỂM DUYỆT CD_014 — CỜ VÀNG (${yellowFlags.length} điểm lưu ý)] Tập tự động chuyển vào Hàng đợi xét duyệt /admin để Chủ thư viện kiểm tra ngữ cảnh.`
    );
    for (const yf of yellowFlags.slice(0, 6)) {
      const loc = yf.line > 0 ? `Dòng ${yf.line}` : 'Đối soát';
      formattedWarnings.push(
        `[CỜ VÀNG · ${yf.pillar} · ${loc}] Khớp "${yf.matched}" — ${yf.reason} (Trích: "${yf.excerpt}")`
      );
    }
  }

  return {
    verdict,
    wordCount: countNormalizedWords(input.contentMarkdown || ''),
    redCount: redFlags.length,
    yellowCount: yellowFlags.length,
    approvalCheck: approvalInfo,
    redFlags,
    yellowFlags,
    formattedWarnings
  };
}
