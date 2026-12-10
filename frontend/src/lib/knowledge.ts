import {
  AudienceBand,
  Book,
  BookLineCode,
  ClassicShelfKind,
  CognitiveDensity,
  Episode,
  KnowledgeMetadata,
  ListeningRhythm,
  NarrativeForm,
  PillarCode
} from './types';
import type { ThematicHallSlug } from './halls';

export type AudienceFilterKey = 'ALL' | 'FOUNDATION' | 'MATURE';

export interface KnowledgePillarDefinition {
  code: PillarCode;
  title: string;
  shortTitle: string;
  description: string;
  defaultHallSlug: ThematicHallSlug;
}

export interface BookLineDefinition {
  code: BookLineCode;
  pillar: PillarCode;
  title: string;
  scopeSummary: string;
  defaultHallSlug: ThematicHallSlug;
  isReservedFuture?: boolean;
}

export interface ControlledConceptDefinition {
  slug: string;
  label: string;
  hint: string;
}

export const KNOWLEDGE_PILLARS: KnowledgePillarDefinition[] = [
  {
    code: 'I',
    title: 'I. Thiên nhiên, Vũ trụ & Khoa học Khám phá',
    shortTitle: 'Thiên nhiên & Vũ trụ',
    description: 'Khám phá bầu trời đêm, Trái Đất, muôn loài và các quy luật kỳ diệu của tự nhiên.',
    defaultHallSlug: 'thien-nhien-vu-tru'
  },
  {
    code: 'II',
    title: 'II. Dòng chảy Nhân loại, Đất Việt & Người Mở Đường',
    shortTitle: 'Dòng chảy Nhân loại',
    description: 'Theo dấu chân con người qua các nền văn minh, lịch sử, phong thổ Việt Nam và tiểu sử danh nhân.',
    defaultHallSlug: 'dong-chay-nhan-loai'
  },
  {
    code: 'III',
    title: 'III. Thế giới Hôm nay, Kinh tế, Luật lệ & Tương lai',
    shortTitle: 'Thế giới Hôm nay',
    description: 'Giải mã thế giới số, AI, đồng tiền, luật pháp, công dân và bản đồ nghề nghiệp tương lai.',
    defaultHallSlug: 'the-gioi-hom-nay'
  },
  {
    code: 'IV',
    title: 'IV. Hiểu mình, Nội tâm & Hành trình Trưởng thành',
    shortTitle: 'Hiểu mình & Trưởng thành',
    description: 'Thấu hiểu cơ thể đang lớn, cảm xúc bên trong, mối quan hệ người với người và nghệ thuật tự chủ.',
    defaultHallSlug: 'hieu-minh-truong-thanh'
  },
  {
    code: 'V',
    title: 'V. Đời sống Thực hành, Ẩm thực, Sáng tạo & Kỹ năng Sống',
    shortTitle: 'Đời sống & Thực hành',
    description: 'Nuôi dưỡng đôi tay khéo léo qua văn hóa ẩm thực, nếp nhà, thủ công, an toàn sống và thể thao.',
    defaultHallSlug: 'doi-song-thuc-hanh'
  },
  {
    code: 'VI',
    title: 'VI. Tư duy Độc lập, Logic & Triết học Nhân sinh',
    shortTitle: 'Tư duy & Triết học',
    description: 'Rèn trí tuệ độc lập qua những câu hỏi lớn, tư duy phản biện, nhận diện ngụy biện và xác suất.',
    defaultHallSlug: 'tu-duy-triet-hoc'
  },
  {
    code: 'VII',
    title: 'VII. Văn chương, Ngôn từ & Cảm thụ Nghệ thuật',
    shortTitle: 'Văn chương & Nghệ thuật',
    description: 'Bồi đắp trí tưởng tượng qua thần thoại, kinh điển, truyện hư cấu, vẻ đẹp tiếng Việt và nghệ thuật.',
    defaultHallSlug: 'van-chuong-nghe-thuat'
  },
  {
    code: 'VIII',
    title: 'VIII. Giải trí Lành mạnh, Trinh thám & Thế giới Kỳ thú',
    shortTitle: 'Giải trí & Kỳ thú',
    description: 'Thư giãn mỗi tối cùng tiếng cười thông minh, vụ án suy luận, văn hóa chòm sao và chuyện lạ có thật.',
    defaultHallSlug: 'giai-tri-ky-thu'
  }
];

export const BOOK_LINES: BookLineDefinition[] = [
  // Kệ I: Thiên nhiên & Vũ trụ (4 dòng)
  {
    code: 'I.1',
    pillar: 'I',
    title: 'Vũ trụ & Bầu trời đêm',
    scopeSummary: 'Thiên văn học, Hệ Mặt Trời, đời sống các vì sao, thiên hà và lịch sử quan sát không gian',
    defaultHallSlug: 'thien-nhien-vu-tru'
  },
  {
    code: 'I.2',
    pillar: 'I',
    title: 'Trái Đất, Đại dương & Khí hậu',
    scopeSummary: 'Địa chất kiến tạo, đại dương sâu, khí quyển, gió mùa và tương lai sinh thái hành tinh',
    defaultHallSlug: 'thien-nhien-vu-tru'
  },
  {
    code: 'I.3',
    pillar: 'I',
    title: 'Muôn loài, Sinh thái & Tiến hóa',
    scopeSummary: 'Tập tính động thực vật, mạng lưới rừng già, nấm, vi sinh vật và 4 tỷ năm tiến hóa sự sống',
    defaultHallSlug: 'thien-nhien-vu-tru'
  },
  {
    code: 'I.4',
    pillar: 'I',
    title: 'Vật lý, Hóa học & Lịch sử Phát kiến',
    scopeSummary: 'Những quy luật vô hình quanh ta, thế giới vi mô và câu chuyện đằng sau các phát minh khoa học',
    defaultHallSlug: 'thien-nhien-vu-tru'
  },

  // Kệ II: Dòng chảy Nhân loại (5 dòng)
  {
    code: 'II.1',
    pillar: 'II',
    title: 'Khảo cổ & Các nền văn minh cổ đại',
    scopeSummary: 'Những đô thị cổ, di chỉ khảo cổ, thành tựu và bí ẩn của các nền văn minh nhân loại',
    defaultHallSlug: 'dong-chay-nhan-loai'
  },
  {
    code: 'II.2',
    pillar: 'II',
    title: 'Bước ngoặt lịch sử Việt Nam & Thế giới',
    scopeSummary: 'Những khúc rẽ định mệnh trong lịch sử Việt Nam và thế giới qua lăng kính bằng chứng, địa thế',
    defaultHallSlug: 'dong-chay-nhan-loai'
  },
  {
    code: 'II.3',
    pillar: 'II',
    title: 'Bản sắc, Phong thổ & Làng nghề Đất Việt',
    scopeSummary: 'Bốn mùa quê hương, làng nghề thủ công, phong tục, di sản và huyền tích văn hóa Việt Nam',
    defaultHallSlug: 'dong-chay-nhan-loai'
  },
  {
    code: 'II.4',
    pillar: 'II',
    title: 'Địa văn hóa & Đời sống các dân tộc',
    scopeSummary: 'Du ký văn hóa năm châu, cách các dân tộc thích nghi tự nhiên, lễ hội và nếp sống thế giới',
    defaultHallSlug: 'dong-chay-nhan-loai'
  },
  {
    code: 'II.5',
    pillar: 'II',
    title: 'Tiểu sử & Những người mở đường',
    scopeSummary: 'Chân dung tự sự các nhà khoa học, nhà tư tưởng, thầy thuốc, nghệ nhân từ thuở thiếu thời',
    defaultHallSlug: 'dong-chay-nhan-loai'
  },

  // Kệ III: Thế giới Hôm nay (4 dòng)
  {
    code: 'III.1',
    pillar: 'III',
    title: 'Thế giới số, Truyền thông, Thuật toán & AI',
    scopeSummary: 'Internet, mạng xã hội, thuật toán gợi ý, trí tuệ nhân tạo, sức đề kháng tin giả và công nghệ mới',
    defaultHallSlug: 'the-gioi-hom-nay'
  },
  {
    code: 'III.2',
    pillar: 'III',
    title: 'Kinh tế học đời thường, Đồng tiền & Thương mại',
    scopeSummary: 'Lịch sử và bản chất đồng tiền, tiết kiệm, giá trị lao động, thị trường và chuỗi cung ứng toàn cầu',
    defaultHallSlug: 'the-gioi-hom-nay'
  },
  {
    code: 'III.3',
    pillar: 'III',
    title: 'Luật lệ, Công bằng, Quyền & Trách nhiệm công dân',
    scopeSummary: 'Vì sao xã hội cần luật pháp, quyền trẻ em, công bằng xã hội và trách nhiệm của người công dân trẻ',
    defaultHallSlug: 'the-gioi-hom-nay'
  },
  {
    code: 'III.4',
    pillar: 'III',
    title: 'Thế giới nghề nghiệp & Chân trời tương lai',
    scopeSummary: 'Bức tranh chân thực các nghề nghiệp đương đại và những năng lực con người trong tương lai',
    defaultHallSlug: 'the-gioi-hom-nay'
  },

  // Kệ IV: Hiểu mình & Trưởng thành (4 dòng)
  {
    code: 'IV.1',
    pillar: 'IV',
    title: 'Cơ thể, Bộ não & Giấc ngủ tuổi đang lớn',
    scopeSummary: 'Sinh học tuổi dậy thì, bộ não thiếu niên đang tái cấu trúc, khoa học giấc ngủ và sức khỏe thể chất',
    defaultHallSlug: 'hieu-minh-truong-thanh'
  },
  {
    code: 'IV.2',
    pillar: 'IV',
    title: 'Thế giới nội tâm, Cảm xúc & Bản lĩnh tinh thần',
    scopeSummary: 'Nhận diện cảm xúc phức hợp, sự cô đơn, lòng tự trọng, vượt qua thất bại và định hình bản sắc',
    defaultHallSlug: 'hieu-minh-truong-thanh'
  },
  {
    code: 'IV.3',
    pillar: 'IV',
    title: 'Tình bạn, Gia đình, Tình cảm & Thấu cảm',
    scopeSummary: 'Kết bạn chân thành, ranh giới cá nhân, hóa giải xung đột, rung động đầu đời và thấu hiểu gia đình',
    defaultHallSlug: 'hieu-minh-truong-thanh'
  },
  {
    code: 'IV.4',
    pillar: 'IV',
    title: 'Nghệ thuật Tự học sâu, Tập trung & Quản trị bản thân',
    scopeSummary: 'Khoa học ghi nhớ, rèn sự tập trung sâu, thói quen bền bỉ và làm chủ hành trình tự học',
    defaultHallSlug: 'hieu-minh-truong-thanh'
  },

  // Kệ V: Đời sống & Thực hành (4 dòng)
  {
    code: 'V.1',
    pillar: 'V',
    title: 'Văn hóa Ẩm thực & Chuyện góc bếp',
    scopeSummary: 'Khoa học và văn hóa trong từng món ăn, lịch sử nguyên liệu, gia vị và niềm vui căn bếp ấm',
    defaultHallSlug: 'doi-song-thuc-hanh'
  },
  {
    code: 'V.2',
    pillar: 'V',
    title: 'Đôi tay Khéo léo, Không gian sống & Sáng tạo thủ công',
    scopeSummary: 'Chăm sóc không gian riêng, trồng cây, làm đồ thủ công và niềm vui tự tay tạo tác vật dụng',
    defaultHallSlug: 'doi-song-thuc-hanh'
  },
  {
    code: 'V.3',
    pillar: 'V',
    title: 'Kỹ năng An toàn, Sinh tồn & Tự lập đời thực',
    scopeSummary: 'Sơ cứu cơ bản, ứng phó tình huống khẩn cấp, an toàn khi di chuyển và kỹ năng xoay xở tự lập',
    defaultHallSlug: 'doi-song-thuc-hanh'
  },
  {
    code: 'V.4',
    pillar: 'V',
    title: 'Tinh thần Thể thao & Chuyện đẹp trên đấu trường',
    scopeSummary: 'Lịch sử các môn thể thao, ý chí vượt giới hạn, tinh thần đồng đội và cao thượng',
    defaultHallSlug: 'doi-song-thuc-hanh'
  },

  // Kệ VI: Tư duy & Triết học (3 dòng)
  {
    code: 'VI.1',
    pillar: 'VI',
    title: 'Triết học nhân sinh & Những câu hỏi lớn',
    scopeSummary: 'Đối thoại về hạnh phúc, tự do, công bằng, đạo đức, ý nghĩa cuộc sống và lịch sử tư tưởng',
    defaultHallSlug: 'tu-duy-triet-hoc'
  },
  {
    code: 'VI.2',
    pillar: 'VI',
    title: 'Tư duy phản biện, Logic & Nhận diện ngụy biện',
    scopeSummary: 'Thiên kiến nhận thức, các lỗi ngụy biện đời thường, suy luận bằng chứng và tư duy độc lập',
    defaultHallSlug: 'tu-duy-triet-hoc'
  },
  {
    code: 'VI.3',
    pillar: 'VI',
    title: 'Tư duy Toán học, Xác suất & Vẻ đẹp hình mẫu',
    scopeSummary: 'Lịch sử những con số, mật mã học, tư duy xác suất ra quyết định và trật tự hình học tự nhiên',
    defaultHallSlug: 'tu-duy-triet-hoc'
  },

  // Kệ VII: Văn chương & Nghệ thuật (5 dòng)
  {
    code: 'VII.1',
    pillar: 'VII',
    title: 'Thần thoại, Sử thi & Cổ tích nguyên bản',
    scopeSummary: 'Kho tàng thần thoại Hy Lạp, Bắc Âu, Á Đông và cổ tích thế giới kể lại giàu chiều sâu nhân văn',
    defaultHallSlug: 'van-chuong-nghe-thuat'
  },
  {
    code: 'VII.2',
    pillar: 'VII',
    title: 'Văn chương Kinh điển Thế giới & Việt Nam kể đêm',
    scopeSummary: 'Tuyển tập truyện ngắn và tiểu thuyết kinh điển vượt thời gian chuyển thể cho trải nghiệm nghe tối',
    defaultHallSlug: 'van-chuong-nghe-thuat'
  },
  {
    code: 'VII.3',
    pillar: 'VII',
    title: 'Thế giới Truyện Hư cấu Độc quyền Đồi Mơ',
    scopeSummary: 'Các tác phẩm đồng thoại, phiêu lưu, kỳ ảo và trưởng thành nguyên bản của Thư viện Đồi Mơ',
    defaultHallSlug: 'van-chuong-nghe-thuat'
  },
  {
    code: 'VII.4',
    pillar: 'VII',
    title: 'Vẻ đẹp Tiếng Việt, Thi ca & Nghệ thuật biểu đạt',
    scopeSummary: 'Từ nguyên tiếng Việt, nhạc tính thanh điệu, ca dao, thi ca và nghệ thuật lắng nghe – trò chuyện',
    defaultHallSlug: 'van-chuong-nghe-thuat'
  },
  {
    code: 'VII.5',
    pillar: 'VII',
    title: 'Âm nhạc, Hội họa, Kiến trúc & Điện ảnh',
    scopeSummary: 'Thường thức âm nhạc cổ điển – dân gian, câu chuyện đằng sau các bức họa, kiến trúc và điện ảnh',
    defaultHallSlug: 'van-chuong-nghe-thuat'
  },

  // Kệ VIII: Giải trí & Kỳ thú (4 dòng)
  {
    code: 'VIII.1',
    pillar: 'VIII',
    title: 'Tiếng cười Đêm & Chuyện Hóm hỉnh',
    scopeSummary: 'Truyện cười thông minh dân gian Việt Nam – thế giới và chuyện tuổi học trò dí dỏm thư giãn cuối ngày',
    defaultHallSlug: 'giai-tri-ky-thu'
  },
  {
    code: 'VIII.2',
    pillar: 'VIII',
    title: 'Trinh thám Thông minh & Bí ẩn Chưa Lời Giải',
    scopeSummary: 'Những vụ án suy luận logic thanh lịch và các bí ẩn lịch sử – tự nhiên kích thích trí tò mò',
    defaultHallSlug: 'giai-tri-ky-thu'
  },
  {
    code: 'VIII.3',
    pillar: 'VIII',
    title: 'Chòm sao, Cung mệnh & Văn hóa Biểu tượng',
    scopeSummary: 'Truyền thuyết 12 chòm sao hoàng đạo, 12 con giáp, lịch pháp Đông – Tây và sắc màu tính cách văn minh',
    defaultHallSlug: 'giai-tri-ky-thu'
  },
  {
    code: 'VIII.4',
    pillar: 'VIII',
    title: 'Chuyện Lạ Có Thật & Hậu trường Văn hóa Trẻ',
    scopeSummary: 'Những sự thật kỳ quặc khó tin, kỷ lục thú vị và lịch sử ra đời các trò chơi, truyện tranh nổi tiếng',
    defaultHallSlug: 'giai-tri-ky-thu'
  }
];

export const ACTIVE_BOOK_LINES = BOOK_LINES.filter((line) => !line.isReservedFuture);

export const CROSS_CUTTING_CONCEPTS: ControlledConceptDefinition[] = [
  { slug: 'he-thong', label: 'Hệ thống & Mạng lưới', hint: 'Các phần tử liên kết tạo nên chỉnh thể' },
  { slug: 'nhan-qua', label: 'Nguyên nhân & Hệ quả', hint: 'Mạch dẫn từ căn nguyên tới kết quả' },
  { slug: 'bien-doi-tien-hoa', label: 'Biến đổi & Thích nghi', hint: 'Sự chuyển hóa của vật chất và muôn loài' },
  { slug: 'can-bang-ben-vung', label: 'Cân bằng & Bền vững', hint: 'Sự hài hòa giữa con người và tự nhiên' },
  { slug: 'ban-sac-coi-nguon', label: 'Bản sắc & Cội nguồn', hint: 'Ký ức văn hóa, quê hương và căn cốt cá nhân' },
  { slug: 'da-goc-nhin', label: 'Đa góc nhìn', hint: 'Nhìn một sự việc từ nhiều điểm đứng khác nhau' },
  { slug: 'quy-luat-mau-hinh', label: 'Quy luật & Hình mẫu', hint: 'Những trật tự lặp lại âm thầm trong tự nhiên' },
  { slug: 'cong-bang-trach-nhiem', label: 'Công bằng & Trách nhiệm', hint: 'Quyền lợi, bổn phận và lòng tử tế' },
  { slug: 'phat-kien-sang-tao', label: 'Phát kiến & Sáng tạo', hint: 'Từ câu hỏi tò mò đến giải pháp mới' },
  { slug: 'tuong-thuoc-ket-noi', label: 'Giao thoa & Tương thuộc', hint: 'Sự gắn kết giữa các vùng đất và cộng đồng' },
  { slug: 'su-that-bang-chung', label: 'Sự thật & Bằng chứng', hint: 'Kiểm chứng thông tin thay vì tin theo lời đồn' },
  { slug: 'cai-dep-hai-hoa', label: 'Cái đẹp & Sự tinh tế', hint: 'Cảm thụ thanh âm, ngôn từ và nếp sống đẹp' }
];

export const LIBERAL_COMPETENCIES: { slug: string; label: string }[] = [
  { slug: 'hieu-the-gioi-tu-nhien', label: 'Hiểu thế giới tự nhiên' },
  { slug: 'hieu-lich-su-van-hoa-xa-hoi', label: 'Hiểu lịch sử, văn hóa & xã hội' },
  { slug: 'hieu-ban-than-va-nguoi-khac', label: 'Hiểu bản thân & người khác' },
  { slug: 'tu-duy-doc-lap', label: 'Phát triển tư duy độc lập' },
  { slug: 'tri-tuong-tuong-sang-tao', label: 'Trí tưởng tượng & sáng tạo' },
  { slug: 'cam-thu-nghe-thuat-cai-dep', label: 'Cảm thụ nghệ thuật & cái đẹp' },
  { slug: 'chinh-kien-he-gia-tri', label: 'Hình thành chính kiến & hệ giá trị' },
  { slug: 'nhan-ai-trach-nhiem', label: 'Nuôi dưỡng lòng nhân ái & trách nhiệm' }
];

export const AUDIENCE_BAND_OPTIONS: {
  value: AudienceBand;
  label: string;
  shortLabel: string;
  defaultAgeRange: string;
}[] = [
  {
    value: 'foundation_8_11',
    label: 'Khởi mở (6–11 tuổi)',
    shortLabel: '6–11 tuổi',
    defaultAgeRange: '8–11 tuổi'
  },
  {
    value: 'core_9_15',
    label: 'Trọng tâm liên độ tuổi (9–15 tuổi)',
    shortLabel: '9–15 tuổi',
    defaultAgeRange: '9–15 tuổi'
  },
  {
    value: 'mature_12_18',
    label: 'Suy tưởng chiều sâu (12–18 tuổi)',
    shortLabel: '12–18 tuổi',
    defaultAgeRange: '11–18 tuổi'
  },
  {
    value: 'cross_age',
    label: 'Liên độ tuổi rộng (8–18+ tuổi)',
    shortLabel: 'Liên độ tuổi',
    defaultAgeRange: '8–18 tuổi'
  }
];

export const AUDIENCE_FILTER_PILLS: {
  key: AudienceFilterKey;
  label: string;
}[] = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'FOUNDATION', label: 'Khởi mở (8–11)' },
  { key: 'MATURE', label: 'Suy tưởng (12–18)' }
];

export function parseSavedAudienceFilter(raw?: string | null): AudienceFilterKey {
  if (!raw) return 'ALL';
  if (raw === 'ALL' || raw === 'FOUNDATION' || raw === 'MATURE') return raw;
  if (raw === 'CHILD') return 'FOUNDATION';
  if (raw === 'TEEN') return 'MATURE';
  return 'ALL';
}

export function normalizeAudienceBand(
  band?: AudienceBand | string | null
): 'foundation_8_11' | 'core_9_15' | 'mature_12_18' | 'cross_age' | undefined {
  switch (band) {
    case 'foundation_8_11':
    case 'child_4_10':
      return 'foundation_8_11';
    case 'core_9_15':
    case 'bridge_8_12':
      return 'core_9_15';
    case 'mature_12_18':
    case 'teen_11_15':
      return 'mature_12_18';
    case 'cross_age':
    case 'family_all':
      return 'cross_age';
    default:
      return undefined;
  }
}

export const LISTENING_RHYTHM_OPTIONS: { value: ListeningRhythm; label: string }[] = [
  { value: 'wind_down', label: 'Nhịp Lắng Dịu · Thư thái trước giờ đi ngủ' },
  { value: 'curious_evening', label: 'Nhịp Khơi Mở · Khám phá & suy tưởng buổi tối' }
];

export const COGNITIVE_DENSITY_OPTIONS: { value: CognitiveDensity; label: string }[] = [
  { value: 'gentle', label: 'Nhẹ nhàng, thư giãn' },
  { value: 'balanced', label: 'Vừa sức suy ngẫm' },
  { value: 'deep', label: 'Chiều sâu khai phóng' }
];

export const NARRATIVE_FORM_OPTIONS: { value: NarrativeForm; label: string }[] = [
  { value: 'van-chuong-huyen-thoai', label: 'Đồng thoại / Huyền thoại / Văn chương' },
  { value: 'giai-ma-doi-thuong', label: 'Giải mã hiện tượng từ đời thường' },
  { value: 'du-ky-nhap-vai', label: 'Du ký không gian & thời gian' },
  { value: 'lich-su-phat-kien', label: 'Lịch sử câu hỏi & phát kiến' },
  { value: 'chan-dung-nghe-nghiep', label: 'Chân dung con người & nghề nghiệp' },
  { value: 'doi-thoai-suy-tuong', label: 'Đối thoại & suy tưởng triết học' },
  { value: 'hai-huoc-di-dom', label: 'Truyện kể hóm hỉnh & tiếng cười thông minh' },
  { value: 'trinh-tham-bi-an', label: 'Trinh thám suy luận & giải mã bí ẩn' },
  { value: 'bieu-tuong-van-hoa', label: 'Chòm sao, lịch pháp & biểu tượng văn hóa' }
];

export const CLASSIC_SHELF_OPTIONS: {
  value: ClassicShelfKind;
  label: string;
  shortLabel: string;
  hint: string;
}[] = [
  {
    value: 'original',
    label: 'Sách Đồi Mơ',
    shortLabel: 'Sách Đồi Mơ',
    hint: 'Tác phẩm sáng tác, khảo cứu và kể mới nguyên bản của đội ngũ Đồi Mơ'
  },
  {
    value: 'curated',
    label: 'Đồi Mơ Giới thiệu · Tuyển chọn chung',
    shortLabel: 'Đồi Mơ giới thiệu',
    hint: 'Tuyển tập liên văn hóa hoặc tác phẩm tri thức chọn lọc do Đồi Mơ giới thiệu'
  },
  {
    value: 'vietnam_classic',
    label: 'Đồi Mơ Giới thiệu · Kinh điển Việt Nam',
    shortLabel: 'Kinh điển Việt Nam',
    hint: 'Trang văn, huyền tích và tác phẩm Việt Nam — Đồi Mơ tuyển chọn đọc đêm toàn văn'
  },
  {
    value: 'world_classic',
    label: 'Đồi Mơ Giới thiệu · Kinh điển Thế giới',
    shortLabel: 'Kinh điển Thế giới',
    hint: 'Kiệt tác phương Đông và phương Tây — Đồi Mơ chuyển ngữ mới đọc đêm toàn văn'
  }
];

export function getBookLineByCode(code?: string | null): BookLineDefinition | undefined {
  if (!code) return undefined;
  return BOOK_LINES.find((line) => line.code === code);
}

export function getPillarByCode(code?: string | null): KnowledgePillarDefinition | undefined {
  if (!code) return undefined;
  return KNOWLEDGE_PILLARS.find((p) => p.code === code);
}

export function getConceptBySlug(slug: string): ControlledConceptDefinition | undefined {
  return CROSS_CUTTING_CONCEPTS.find((c) => c.slug === slug);
}

export function inferBookAudienceBand(
  book: Pick<Book, 'ageRange' | 'knowledgeMeta'>
): 'foundation_8_11' | 'core_9_15' | 'mature_12_18' | 'cross_age' {
  const normalizedMeta = normalizeAudienceBand(book.knowledgeMeta?.audienceBand);
  if (normalizedMeta) {
    return normalizedMeta;
  }
  const raw = (book.ageRange || '').normalize('NFC').toLowerCase();
  if (raw.includes('mọi') || raw.includes('gia đình') || raw.includes('liên độ tuổi')) {
    return 'cross_age';
  }

  const nums = (raw.match(/\d+/g) || []).map((n) => parseInt(n, 10)).filter((n) => !isNaN(n));
  if (nums.length >= 2) {
    const minAge = Math.min(...nums);
    const maxAge = Math.max(...nums);
    if (maxAge <= 11 && minAge <= 8) return 'foundation_8_11';
    if (minAge >= 11 && maxAge >= 16) return 'mature_12_18';
    if (minAge <= 10 && maxAge >= 13) return 'core_9_15';
  }
  if (raw.includes('thcs') || raw.includes('12–18') || raw.includes('11–18')) {
    return 'mature_12_18';
  }
  return 'core_9_15';
}

export function matchesAudienceFilter(
  book: Pick<Book, 'ageRange' | 'knowledgeMeta'>,
  filter: AudienceFilterKey
): boolean {
  if (filter === 'ALL') return true;
  const band = inferBookAudienceBand(book);
  if (band === 'cross_age' || band === 'core_9_15') return true;
  if (filter === 'FOUNDATION') return band === 'foundation_8_11';
  if (filter === 'MATURE') return band === 'mature_12_18';
  return true;
}

function normalizeText(input?: string | null): string {
  return (input || '').normalize('NFC').toLowerCase().trim();
}

export function buildKnowledgeSearchBlob(meta?: KnowledgeMetadata): string {
  if (!meta) return '';
  const parts: string[] = [];
  if (meta.primaryLine) {
    const line = getBookLineByCode(meta.primaryLine);
    if (line) parts.push(line.code, line.title, line.scopeSummary);
  }
  if (meta.secondaryLines) {
    for (const code of meta.secondaryLines) {
      const line = getBookLineByCode(code);
      if (line) parts.push(line.code, line.title);
    }
  }
  if (meta.crossCuttingConcepts) {
    for (const slug of meta.crossCuttingConcepts) {
      const c = getConceptBySlug(slug);
      parts.push(slug.replace(/-/g, ' '));
      if (c) parts.push(c.label);
    }
  }
  if (meta.topicKeywords) {
    parts.push(...meta.topicKeywords);
  }
  if (meta.curriculumAnchors) {
    for (const anchor of meta.curriculumAnchors) {
      parts.push(anchor, anchor.replace(/[-_:]/g, ' '));
    }
  }
  if (meta.recommendedGrades && meta.recommendedGrades.length > 0) {
    for (const g of meta.recommendedGrades) {
      parts.push(`lớp ${g}`, `lop ${g}`);
    }
  }
  if (meta.classicShelf && meta.classicShelf !== 'original') {
    const shelfOpt = CLASSIC_SHELF_OPTIONS.find((o) => o.value === meta.classicShelf);
    if (shelfOpt) {
      parts.push(shelfOpt.label, shelfOpt.shortLabel, 'kinh điển', 'những đêm đọc sách cùng đồi mơ');
    }
  }
  if (meta.readingSeason) {
    parts.push(meta.readingSeason, 'những đêm đọc sách cùng đồi mơ', 'đọc sách cùng đồi mơ');
  }
  if (meta.librarianNote) {
    parts.push(meta.librarianNote);
  }
  if (meta.isBilingual || (meta.languages && meta.languages.includes('en'))) {
    parts.push('song ngữ', 'song ngu', 'bilingual', 'english', 'tiếng anh', 'anh việt');
  }
  return normalizeText(parts.join(' '));
}

export function matchesEpisodeKnowledgeQuery(
  episode: Pick<
    Episode,
    'title' | 'titleEn' | 'episodeCode' | 'categoryTag' | 'summary' | 'knowledgeMeta'
  >,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  if (
    normalizeText(episode.title).includes(normalizedQuery) ||
    normalizeText(episode.titleEn).includes(normalizedQuery) ||
    normalizeText(episode.episodeCode).includes(normalizedQuery) ||
    normalizeText(episode.categoryTag).includes(normalizedQuery) ||
    normalizeText(episode.summary).includes(normalizedQuery)
  ) {
    return true;
  }
  return buildKnowledgeSearchBlob(episode.knowledgeMeta).includes(normalizedQuery);
}

export function matchesBookKnowledgeQuery(
  book: Pick<Book, 'title' | 'subtitle' | 'author' | 'ageRange' | 'genreTag' | 'knowledgeMeta'> & {
    episodes?: Pick<
      Episode,
      'title' | 'titleEn' | 'episodeCode' | 'categoryTag' | 'summary' | 'knowledgeMeta'
    >[];
  },
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  if (
    normalizeText(book.title).includes(normalizedQuery) ||
    normalizeText(book.subtitle).includes(normalizedQuery) ||
    normalizeText(book.author).includes(normalizedQuery) ||
    normalizeText(book.ageRange).includes(normalizedQuery) ||
    normalizeText(book.genreTag).includes(normalizedQuery)
  ) {
    return true;
  }
  if (buildKnowledgeSearchBlob(book.knowledgeMeta).includes(normalizedQuery)) {
    return true;
  }
  if (book.episodes) {
    return book.episodes.some((ep) => matchesEpisodeKnowledgeQuery(ep, normalizedQuery));
  }
  return false;
}

export function sanitizeKnowledgeMetadata(
  raw?: Partial<KnowledgeMetadata> | null
): KnowledgeMetadata | undefined {
  if (!raw || typeof raw !== 'object') return undefined;

  const primaryLine = raw.primaryLine && getBookLineByCode(raw.primaryLine) ? raw.primaryLine : undefined;
  const lineDef = primaryLine ? getBookLineByCode(primaryLine) : undefined;
  const primaryPillar = lineDef?.pillar || raw.primaryPillar;

  const secondaryLines = Array.isArray(raw.secondaryLines)
    ? Array.from(
        new Set(
          raw.secondaryLines.filter(
            (code): code is BookLineCode =>
              Boolean(getBookLineByCode(code)) && code !== primaryLine
          )
        )
      ).slice(0, 2)
    : undefined;

  const crossCuttingConcepts = Array.isArray(raw.crossCuttingConcepts)
    ? Array.from(
        new Set(
          raw.crossCuttingConcepts
            .map((s) => String(s).trim())
            .filter(Boolean)
        )
      ).slice(0, 6)
    : undefined;

  const liberalCompetencies = Array.isArray(raw.liberalCompetencies)
    ? Array.from(new Set(raw.liberalCompetencies.map((s) => String(s).trim()).filter(Boolean)))
    : undefined;

  const curriculumAnchors = Array.isArray(raw.curriculumAnchors)
    ? Array.from(
        new Set(
          raw.curriculumAnchors
            .map((s) => String(s).normalize('NFC').trim())
            .filter(Boolean)
        )
      )
    : undefined;

  const topicKeywords = Array.isArray(raw.topicKeywords)
    ? Array.from(
        new Set(
          raw.topicKeywords
            .map((s) => String(s).normalize('NFC').trim())
            .filter(Boolean)
        )
      )
    : undefined;

  const recommendedGrades = Array.isArray(raw.recommendedGrades)
    ? Array.from(
        new Set(
          raw.recommendedGrades
            .map((n) => Number(n))
            .filter((n) => Number.isInteger(n) && n >= 1 && n <= 12)
        )
      ).sort((a, b) => a - b)
    : undefined;

  const curiosityTrails = Array.isArray(raw.curiosityTrails)
    ? raw.curiosityTrails
        .filter(
          (item) =>
            item &&
            typeof item.targetEpisodeId === 'string' &&
            item.targetEpisodeId.trim() &&
            typeof item.bridgeQuestion === 'string' &&
            item.bridgeQuestion.trim()
        )
        .map((item) => ({
          targetEpisodeId: item.targetEpisodeId.trim(),
          bridgeQuestion: item.bridgeQuestion.normalize('NFC').trim()
        }))
        .slice(0, 2)
    : undefined;

  const normalizedBand = normalizeAudienceBand(raw.audienceBand);

  const isRecommended = raw.isRecommended === true ? true : undefined;
  const recommendedNote =
    typeof raw.recommendedNote === 'string'
      ? raw.recommendedNote.normalize('NFC').trim().slice(0, 140)
      : '';
  const recommendedOrder =
    typeof raw.recommendedOrder === 'number' &&
    Number.isInteger(raw.recommendedOrder) &&
    raw.recommendedOrder >= 0
      ? raw.recommendedOrder
      : undefined;

  const classicShelf: ClassicShelfKind | undefined =
    raw.classicShelf === 'curated' ||
    raw.classicShelf === 'vietnam_classic' ||
    raw.classicShelf === 'world_classic'
      ? raw.classicShelf
      : undefined;

  const cleanInlineField = (val: unknown, maxLen: number): string =>
    typeof val === 'string'
      ? val
          .normalize('NFC')
          .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D]/gu, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, maxLen)
      : '';

  const readingSeason = cleanInlineField(raw.readingSeason, 48);
  const librarianNote = cleanInlineField(raw.librarianNote, 220);
  const isBilingual = raw.isBilingual === true ? true : undefined;
  const languages = Array.isArray(raw.languages)
    ? Array.from(
        new Set(raw.languages.filter((lang): lang is 'vi' | 'en' => lang === 'vi' || lang === 'en'))
      )
    : undefined;

  const cleaned: KnowledgeMetadata = {
    ...(primaryPillar ? { primaryPillar } : {}),
    ...(primaryLine ? { primaryLine } : {}),
    ...(secondaryLines && secondaryLines.length > 0 ? { secondaryLines } : {}),
    ...(normalizedBand ? { audienceBand: normalizedBand } : {}),
    ...(recommendedGrades && recommendedGrades.length > 0 ? { recommendedGrades } : {}),
    ...(raw.listeningRhythm ? { listeningRhythm: raw.listeningRhythm } : {}),
    ...(raw.cognitiveDensity ? { cognitiveDensity: raw.cognitiveDensity } : {}),
    ...(raw.narrativeForm ? { narrativeForm: raw.narrativeForm } : {}),
    ...(crossCuttingConcepts && crossCuttingConcepts.length > 0
      ? { crossCuttingConcepts }
      : {}),
    ...(liberalCompetencies && liberalCompetencies.length > 0 ? { liberalCompetencies } : {}),
    ...(curriculumAnchors && curriculumAnchors.length > 0 ? { curriculumAnchors } : {}),
    ...(topicKeywords && topicKeywords.length > 0 ? { topicKeywords } : {}),
    ...(curiosityTrails && curiosityTrails.length > 0 ? { curiosityTrails } : {}),
    ...(isRecommended ? { isRecommended: true } : {}),
    ...(recommendedNote ? { recommendedNote } : {}),
    ...(recommendedOrder !== undefined ? { recommendedOrder } : {}),
    ...(classicShelf ? { classicShelf } : {}),
    ...(readingSeason ? { readingSeason } : {}),
    ...(librarianNote ? { librarianNote } : {}),
    ...(isBilingual ? { isBilingual: true } : {}),
    ...(languages && languages.length > 0 ? { languages } : {})
  };

  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}
