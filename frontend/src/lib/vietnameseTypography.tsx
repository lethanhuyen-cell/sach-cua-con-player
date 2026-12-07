import React from 'react';

/**
 * BỘ MÁY NGẮT DÒNG NGỮ NGHĨA TIẾNG VIỆT 2 CHẾ ĐỘ (Thư viện Đồi Mơ — Botanical Paper Edition)
 *
 * Giải quyết triệt để hiện tượng trình duyệt coi mỗi âm tiết tiếng Việt là 1 từ rời:
 * 1. Khóa từ ghép đôi 2 âm tiết & tên riêng (không xé "Hành / Tinh", "Khúc / Quanh", "Nghệ / Thuật", "Sư / Tử", "con / đường").
 * 2. Khóa chặt lượng từ/danh từ chỉ loại với danh từ đi sau ("chiếc mũi", "đôi tai", "các nền"), và cấm treo giới từ/liên từ
 *    ở cuối dòng ("trong", "giữa", "và", "&", "của", "với", "cùng"... luôn bám cụm phía sau).
 * 3. Chống rớt 1 âm tiết mồ côi ở dòng cuối cùng.
 * 4. Chế độ A (`<SemanticTitle />` cho tiêu đề lớn căn giữa / trưng bày): chủ động tách theo vế ngữ nghĩa lớn
 *    bằng `<span className="inline-block max-w-full">` để khi đủ rộng vẫn nằm 1 dòng, khi xuống dòng thì tách đúng nhịp vế
 *    ("Lim và Vacci" / "trong thế giới diệu kỳ", "Chiếc La Bàn" / "Giữa Rừng Thông Tin").
 * 5. Chế độ B (`vnFlow(text, variant)` cho danh sách tập căn trái, mục lục, kệ 3 cột, phụ đề, chú thích):
 *    ưu tiên lấp đầy dòng 1 tối đa nhưng chỉ ngắt tại ranh giới cụm từ hợp lệ gần nhất.
 */

const VI_COMPOUND_BIGRAMS = new Set<string>([
  // Tri thức, tự nhiên, vũ trụ, khoa học
  'giải mã', 'thế giới', 'diệu kỳ', 'văn minh', 'khúc quanh', 'lịch sử', 'mật mã', 'hành tinh',
  'vi mô', 'vĩ mô', 'quy luật', 'vạn vật', 'thanh âm', 'sắc màu', 'nghệ thuật', 'mỹ thuật',
  'khoa học', 'vũ trụ', 'thiên nhiên', 'nhân loại', 'trưởng thành', 'đời sống', 'thực hành',
  'tư duy', 'triết học', 'văn chương', 'giải trí', 'kỳ thú', 'bầu trời', 'ánh sáng', 'thông tin',
  'thuật toán', 'nhân tạo', 'tự nhiên', 'tiến hóa', 'khủng long', 'văn hóa', 'năm châu',
  'phong tục', 'dân tộc', 'niên thiếu', 'danh nhân', 'tơ lụa', 'hải trình', 'gia vị',
  'thương cảng', 'kinh tế', 'lao động', 'cung ứng', 'toàn cầu', 'luật pháp', 'công bằng',
  'trẻ em', 'trách nhiệm', 'công dân', 'nghề nghiệp', 'đương đại', 'tương lai', 'sinh học',
  'vật lý', 'hóa học', 'toán học', 'xác suất', 'hình học', 'công thức', 'thiên văn', 'khảo cổ',
  'công nghệ', 'cổ đại', 'hiện đại', 'bước ngoặt', 'bằng chứng', 'địa thế', 'con người',
  'kiến tạo', 'đại dương', 'nhịp thở', 'khí hậu', 'quỹ đạo', 'mặt phẳng', 'sinh vật',
  'chuỗi xoắn', 'nông nghiệp', 'thực chứng', 'sự sống', 'kỷ nguyên', 'tỷ năm', 'nguyên liệu',
  'cơ chế', 'cấu trúc', 'hệ thống', 'năng lượng', 'môi trường', 'sinh thái', 'nguyên tử',
  'phân tử', 'tế bào', 'di truyền', 'trọng lực', 'ánh trăng', 'sao băng', 'thiên hà',

  // Tâm lý, con người, đời sống, giáo dục khai phóng
  'nội tâm', 'tâm lý', 'thiếu niên', 'phán xét', 'cảm xúc', 'tự trọng', 'bản lĩnh', 'tình bạn',
  'gia đình', 'ranh giới', 'cá nhân', 'rung động', 'đầu đời', 'thấu cảm', 'tự học', 'tập trung',
  'ghi nhớ', 'kỷ luật', 'tự chủ', 'thủ công', 'không gian', 'tối giản', 'tinh tế', 'bình tĩnh',
  'xoay xở', 'đời thực', 'kỹ năng', 'an toàn', 'sơ cứu', 'cơ bản', 'ứng phó', 'khẩn cấp',
  'tự lập', 'công cộng', 'vạch đích', 'ý chí', 'chiến thuật', 'cao thượng', 'đấu trường',
  'thể thao', 'đối thoại', 'triết gia', 'hành trình', 'tư tưởng', 'hạnh phúc', 'đạo đức',
  'tự do', 'lẽ sống', 'ngụy biện', 'nhận diện', 'thiên kiến', 'nhận thức', 'đời thường',
  'phản biện', 'thời trang', 'màu sắc', 'phong cách', 'thẩm mỹ', 'căn bếp', 'dậy thì',
  'bộ não', 'giấc ngủ', 'sức bền', 'thể chất', 'tin đồn', 'cơ thể', 'thói quen', 'tinh thần',
  'sự thật', 'ấm áp', 'khả năng', 'vẻ đẹp', 'tổn thương', 'quá khứ', 'chữ viết', 'bạn thân',
  'xa lạ', 'lắng nghe', 'quan sát', 'bảo vệ', 'khám phá', 'trí tuệ', 'ngôn ngữ', 'thông minh',

  // Văn chương, nghệ thuật, đồng thoại, kể chuyện, giải trí
  'thần thoại', 'sử thi', 'nhân văn', 'tuyển tập', 'truyện ngắn', 'truyện cười', 'kinh điển',
  'kiệt tác', 'buổi tối', 'thị trấn', 'bản đồ', 'phiêu lưu', 'kỳ ảo', 'dài kỳ', 'nguyên bản',
  'nguyên tác', 'toàn văn', 'trọn vẹn', 'tiếng cười', 'dân gian', 'hóm hỉnh', 'học trò',
  'thám tử', 'đêm khuya', 'suy luận', 'thanh lịch', 'kinh dị', 'máu me', 'hồ sơ', 'bí ẩn',
  'chòm sao', 'con giáp', 'vùng sao', 'truyền thuyết', 'tiết khí', 'tính cách', 'biểu tượng',
  'kỳ quặc', 'phát minh', 'tình cờ', 'kỷ lục', 'hậu trường', 'tuổi trẻ', 'viễn tưởng',
  'nhà kính', 'ký ức', 'chuyến tàu', 'âm thanh', 'tĩnh lặng', 'mệt mỏi', 'từ nguyên',
  'tiếng việt', 'nhạc tính', 'ca dao', 'thi ca', 'đất nước', 'trò chuyện', 'đèn lồng',
  'kể chuyện', 'bốn mùa', 'làng nghề', 'huyền tích', 'tiểu sử', 'bí mật', 'thường thức',
  'âm nhạc', 'danh họa', 'kiến trúc', 'điện ảnh', 'nếp nhà', 'chợ phiên', 'đồng tiền',
  'con đường', 'bước chân', 'bước chạy', 'bữa cỏ', 'thầm lặng', 'vô hình', 'mùa thu',
  'mùa xuân', 'mùa hạ', 'mùa đông', 'đầu tiên', 'mở đầu', 'chương mở', 'lời mở', 'khởi đầu',
  'trầm lắng', 'khoai tây', 'sữa chua', 'trái cây', 'phô mai', 'trà sữa', 'trân châu',
  'đường nâu', 'cà chua', 'xì dầu', 'rau củ', 'múi cau', 'gác xép', 'nhà hàng', 'kho báu',
  'nấm hương', 'nấm rừng', 'đàn cầm', 'thảm rêu', 'vách đá', 'áo bông', 'áo bùn', 'trút mưa',
  'hạt dẻ', 'ăn vụng', 'hạt giống', 'tiếng nói', 'ngọn đèn', 'la bàn', 'câu chuyện', 'câu hỏi',
  'luật chơi', 'xã hội', 'lạc bộ', 'thời gian', 'đôi tay', 'đôi mắt', 'đôi cánh', 'ngón tay',
  'mùa cây', 'lá mới', 'lá cuộn', 'túi rỗng', 'quả sồi', 'ngủ yên', 'đá xanh', 'sợi dây',
  'dây đàn', 'tầng đất', 'dòng sông', 'con nước', 'rẽ lối', 'trật tự', 'nâng đỡ', 'lời chê',
  'mười hai', 'bên kia', 'phía sau', 'bên trong', 'trạc tuổi', 'khép lại', 'lên kệ', 'biên tập',
  'sách nói', 'thủ thư', 'dòng chảy', 'hôm nay', 'ẩm thực', 'nhân sinh', 'cái đẹp', 'muôn loài',
  'mở đường', 'luật lệ', 'tán sồi', 'vòng gỗ', 'cổ thụ', 'cảng biển', 'trạm dịch', 'quá tải',
  'hạ tầng', 'quyền lực', 'tự chủ', 'thủy văn', 'giữ nước', 'chữ in', 'phát kiến', 'lúa nước',
  'âm dương',

  // Địa danh, thiên văn & danh từ riêng phổ biến trong thư viện
  'trái đất', 'việt nam', 'đất việt', 'mặt trời', 'mặt trăng', 'hoàng đạo', 'phương tây',
  'phương đông', 'phương nam', 'phương bắc', 'bạch dương', 'kim ngưu', 'song tử', 'cự giải',
  'sư tử', 'xử nữ', 'thiên bình', 'thiên yết', 'nhân mã', 'ma kết', 'bảo bình', 'song ngư',
  'bắc đẩu', 'bắc cực', 'thập tự', 'hy lạp', 'ai cập', 'la mã', 'bắc âu', 'á đông', 'đồi mơ',
  'đông tây'
]);

/**
 * Lớp 2A — Lượng từ, danh từ chỉ loại, danh xưng & phó từ phủ định đi sát danh từ/động từ ngay sau
 * (kết dính chặt hơn liên từ/giới từ bên ngoài để "và chiếc mũi" -> "và_chiếc_mũi", không bị "và_chiếc | mũi").
 */
const VI_INNER_PREFIXES = new Set<string>([
  'các', 'những', 'mọi', 'mỗi', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín',
  'mười', 'trăm', 'nghìn', 'ngàn', 'vài', 'chiếc', 'con', 'cái', 'cuốn', 'quyển', 'bức', 'ngọn',
  'viên', 'hạt', 'tấm', 'đôi', 'cặp', 'bông', 'quả', 'trái', 'căn', 'ngôi', 'dòng', 'nền', 'chòm',
  'vùng', 'nhóm', 'bữa', 'mùa', 'tầng', 'sợi', 'lớp', 'bác', 'cô', 'chú', 'anh', 'chị', 'ông',
  'bà', 'bạn', 'không', 'chưa', 'chẳng', 'rất', 'thật', 'tiểu', 'câu'
]);

/**
 * Lớp 2B — Giới từ, liên từ & ký hiệu nối tuyệt đối không bao giờ được treo lơ lửng cuối dòng.
 */
const VI_OUTER_CONNECTORS = new Set<string>([
  'và', '&', '·', '—', '–', 'hay', 'hoặc', 'nhưng', 'mà', 'cùng', 'với',
  'trong', 'giữa', 'trên', 'dưới', 'bên', 'ngoài', 'trước', 'sau', 'qua',
  'từ', 'đến', 'tới', 'về', 'cho', 'của', 'bằng', 'theo', 'như', 'tại',
  'ở', 'nơi', 'khi', 'vì', 'để'
]);

const SECTION_NUMBER_HEADS = new Set<string>([
  'tập', 'phần', 'chương', 'cuốn', 'quyển', 'số', 'mùa', 'kệ'
]);

const PAUSE_PUNCT_END_RE = /[,.;:?!…)»\]”"]$/;
const NUMERIC_TOKEN_RE = /^\d+([.,]\d+)?%?$/;
const INDEX_VALUE_RE = /^(\d+|[ivxlcdm]+)$/i;
const UPPER_START_RE = /^\p{Lu}/u;
const LOWER_START_RE = /^\p{Ll}/u;

function cleanWordToken(token: string): string {
  return token
    .replace(/^[^\p{L}\p{N}&·—–]+|[^\p{L}\p{N}&·—–]+$/gu, '')
    .toLowerCase();
}

function stripLeadingQuotes(token: string): string {
  return token.replace(/^[“"'(«\[]+/, '');
}

function hasTrailingPausePunct(token: string): boolean {
  return PAUSE_PUNCT_END_RE.test(token);
}

export type VnFlowVariant = 'normal' | 'compact';

/**
 * Chế độ B: Chuẩn hóa khoảng trắng không ngắt (`\u00A0`) theo 4 lượt ưu tiên ngữ pháp tiếng Việt.
 * - `'normal'` (`maxChars = 22`): dùng cho Danh sách tập, Mục lục bộ sách, Phụ đề, Chú thích kệ.
 * - `'compact'` (`maxChars = 16`): dùng cho Tên sách dưới bìa 3:4 ở lưới kệ 3 cột hẹp trên di động.
 */
export function vnFlow(
  input: string | null | undefined,
  variant: VnFlowVariant = 'normal'
): string {
  if (!input) return '';
  const normalized = input.normalize('NFC');
  const maxChars = variant === 'compact' ? 14 : 22;

  return normalized
    .split('\n')
    .map((line) => formatSingleLineFlow(line, maxChars, variant))
    .join('\n');
}

function formatSingleLineFlow(
  line: string,
  maxChars: number,
  variant: VnFlowVariant = 'normal'
): string {
  const trimmed = line.trim();
  if (!trimmed) return line;
  const raw = trimmed.split(/\s+/);
  if (raw.length <= 1) return trimmed;

  const hasLowercaseWord = raw.some((t) => LOWER_START_RE.test(stripLeadingQuotes(t)));

  // Lượt 1: Khóa từ ghép 2 âm tiết, "Tập 01 / Số 9 / Phần 1" và Tên riêng (Chó Barley, Trái Đất...)
  const pass1: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const curr = raw[i];
    if (i + 1 < raw.length && !hasTrailingPausePunct(curr)) {
      const next = raw[i + 1];
      const cw = cleanWordToken(curr);
      const nw = cleanWordToken(next);
      const currCore = stripLeadingQuotes(curr);
      const nextCore = stripLeadingQuotes(next);

      const isProperPairInSentence =
        hasLowercaseWord &&
        i > 0 &&
        UPPER_START_RE.test(currCore) &&
        UPPER_START_RE.test(nextCore);

      const isCompound =
        VI_COMPOUND_BIGRAMS.has(`${cw} ${nw}`) ||
        (SECTION_NUMBER_HEADS.has(cw) && INDEX_VALUE_RE.test(nw)) ||
        isProperPairInSentence;

      if (isCompound && curr.length + 1 + next.length <= maxChars) {
        pass1.push(`${curr}\u00A0${next}`);
        i += 1;
        continue;
      }
    }
    pass1.push(curr);
  }

  // Lượt 2A: Khóa số đếm, lượng từ, danh từ chỉ loại & danh xưng với cụm danh từ ngay sau
  const pass2: string[] = [];
  for (let i = 0; i < pass1.length; i++) {
    const curr = pass1[i];
    if (!curr.includes('\u00A0') && i + 1 < pass1.length && !hasTrailingPausePunct(curr)) {
      const cw = cleanWordToken(curr);
      const next = pass1[i + 1];
      const isInnerPrefix = VI_INNER_PREFIXES.has(cw) || NUMERIC_TOKEN_RE.test(cw);
      if (isInnerPrefix && curr.length + 1 + next.length <= maxChars) {
        pass2.push(`${curr}\u00A0${next}`);
        i += 1;
        continue;
      }
    }
    pass2.push(curr);
  }

  // Lượt 2B: Chống rớt 1 âm tiết mồ côi ở cuối dòng cuối cùng
  if (
    pass2.length >= 2 &&
    raw.length >= 3 &&
    !pass2[pass2.length - 1].includes('\u00A0') &&
    !hasTrailingPausePunct(pass2[pass2.length - 2])
  ) {
    const prev = pass2[pass2.length - 2];
    const last = pass2[pass2.length - 1];
    if (prev.length + 1 + last.length <= maxChars) {
      pass2[pass2.length - 2] = `${prev}\u00A0${last}`;
      pass2.pop();
    }
  }

  // Lượt 3: Khóa giới từ & liên từ bên ngoài ("trong", "giữa", "và", "&", "của"...) vào cụm phía sau
  const pass3: string[] = [];
  for (let i = 0; i < pass2.length; i++) {
    const curr = pass2[i];
    if (!curr.includes('\u00A0') && i + 1 < pass2.length && !hasTrailingPausePunct(curr)) {
      const cw = cleanWordToken(curr);
      const next = pass2[i + 1];
      const allowance =
        variant === 'compact'
          ? maxChars
          : cw === '&' || cw === '·' || cw === '—' || cw === '–'
            ? maxChars + 2
            : maxChars;
      if (VI_OUTER_CONNECTORS.has(cw) && curr.length + 1 + next.length <= allowance) {
        pass3.push(`${curr}\u00A0${next}`);
        i += 1;
        continue;
      }
    }
    pass3.push(curr);
  }

  return pass3.join(' ');
}

const HERO_MULTIWORD_PIVOTS = new Set<string>(['bên kia', 'phía sau', 'bên trong', 'trạc tuổi']);
const HERO_PRIMARY_PREPOSITIONS = new Set<string>([
  'trong', 'giữa', 'cùng', 'với', 'trên', 'dưới', 'ngoài', 'quanh', 'cạnh', 'trước', 'sau', 'nơi', 'khi', 'để'
]);
const HERO_CONJUNCTIONS = new Set<string>(['&', 'và', 'hay', 'hoặc']);
const HERO_SECONDARY_PIVOTS = new Set<string>([
  'của', 'cho', 'về', 'từ', 'qua', 'các', 'những', 'thích', 'kể', 'nối'
]);

/**
 * Tách một vế tiêu đề dài thành tối đa 2 vế ngữ nghĩa cân đối (không cắt ngang từ ghép đôi).
 */
function splitOnceAtBestSemanticPivot(segment: string): string[] {
  const trimmed = segment.trim();
  const words = trimmed.split(/\s+/);
  if (words.length <= 4) return [trimmed];

  const mid = words.length / 2;
  let bestIdx: number | null = null;
  let bestScore = -999;

  for (let i = 2; i <= words.length - 2; i++) {
    const prevClean = cleanWordToken(words[i - 1]);
    const currClean = cleanWordToken(words[i]);
    const nextClean = i + 1 < words.length ? cleanWordToken(words[i + 1]) : '';

    // Không bao giờ tách đôi một từ ghép 2 âm tiết (ví dụ không tách giữa "Thế | Giới" hay "Nghệ | Thuật")
    if (!hasTrailingPausePunct(words[i - 1]) && VI_COMPOUND_BIGRAMS.has(`${prevClean} ${currClean}`)) {
      continue;
    }

    let score: number | null = null;
    const distPenalty = Math.abs(i - mid) * 5;

    if (HERO_MULTIWORD_PIVOTS.has(`${currClean} ${nextClean}`)) {
      score = 100 - distPenalty;
    } else if (HERO_PRIMARY_PREPOSITIONS.has(currClean)) {
      score = 95 - distPenalty;
    } else if (HERO_CONJUNCTIONS.has(currClean)) {
      score = 90 - distPenalty;
    } else if (HERO_SECONDARY_PIVOTS.has(currClean)) {
      score = 84 - distPenalty;
    } else if (words[i - 1].endsWith(',')) {
      score = 80 - distPenalty;
    } else if (words.length >= 6) {
      // Với tiêu đề >= 6 âm tiết không có giới từ/liên từ (vd: "Tuyển Tập Truyện Ngắn Kinh Điển",
      // "Câu Lạc Bộ Thám Tử Đêm Khuya"), ưu tiên điểm ranh giới giữa hai cụm từ ghép hoàn chỉnh gần giữa câu.
      const prevFormsCompound =
        i >= 2 && VI_COMPOUND_BIGRAMS.has(`${cleanWordToken(words[i - 2])} ${prevClean}`);
      const currFormsCompound = Boolean(nextClean) && VI_COMPOUND_BIGRAMS.has(`${currClean} ${nextClean}`);
      if (prevFormsCompound && currFormsCompound) {
        score = 76 - distPenalty;
      }
    }

    if (score !== null && score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  if (bestIdx !== null) {
    return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
  }

  return [trimmed];
}

/**
 * Chế độ A: Tách tiêu đề trưng bày (Đầu trang Bộ sách, Đầu trang Tập) thành các vế ngữ nghĩa lớn.
 */
export function splitVietnameseHeroClauses(input: string | null | undefined): string[] {
  if (!input) return [];
  const trimmed = input.normalize('NFC').trim();
  if (!trimmed) return [];

  // Ưu tiên 1: Dấu hai chấm `:` hoặc gạch ngang dài `—` (vd: "Chương mở đầu: ...", "GU. — ...")
  const punctMatch = trimmed.match(/^(.+?[:—])\s+(.+)$/);
  if (punctMatch) {
    const head = punctMatch[1];
    const tail = punctMatch[2];
    const tailClauses = tail.split(/\s+/).length >= 6 ? splitOnceAtBestSemanticPivot(tail) : [tail];
    return [head, ...tailClauses];
  }

  return splitOnceAtBestSemanticPivot(trimmed);
}

/**
 * Component hiển thị Tiêu đề lớn theo Vế Ngữ Nghĩa (Chế độ A):
 * - Trên màn hình rộng đủ 1 dòng: các vế tự nằm liền trên 1 dòng ngang duy nhất.
 * - Trên màn hình hẹp cần xuống dòng: cả vế ngữ nghĩa thứ 2 rơi trọn xuống dòng dưới
 *   (ví dụ: "Lim và Vacci" / "trong thế giới diệu kỳ"), không bao giờ treo chữ "trong" ở dòng 1.
 */
export function SemanticTitle({
  text,
  variant = 'normal'
}: {
  text: string | null | undefined;
  variant?: VnFlowVariant;
}) {
  const clauses = splitVietnameseHeroClauses(text);
  if (clauses.length <= 1) {
    return <>{vnFlow(text, variant)}</>;
  }

  return (
    <>
      {clauses.map((clause, idx) => (
        <React.Fragment key={`${idx}-${clause}`}>
          {idx > 0 && ' '}
          <span className="inline-block max-w-full">{vnFlow(clause, variant)}</span>
        </React.Fragment>
      ))}
    </>
  );
}
