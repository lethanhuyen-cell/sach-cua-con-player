'use client';

import { useCallback, useEffect, useState } from 'react';

export type FestivePhase = 'christmas' | 'year_transition' | 'new_year';

export interface FestiveSeasonInfo {
  isActive: boolean;
  phase: FestivePhase | null;
  targetNewYear: number;
  eyebrowText: string;
  gateBadgeText: string;
  foyerHeadline: string;
  foyerSubline: string;
  colophonNote: string;
  gateArt: {
    day: string;
    night: string;
  };
  foyerArt: {
    day: string;
    night: string;
  };
}

const DEFAULT_GATE_ART = {
  day: '/images/home/doi-mo-day.jpg',
  night: '/images/home/doi-mo-night.jpg'
};

const DEFAULT_FOYER_ART = {
  day: '/images/home/foyer-day.jpg',
  night: '/images/home/foyer-night.jpg'
};

export const FESTIVE_GATE_ART = {
  day: '/images/home/doi-mo-noel-day.webp',
  night: '/images/home/doi-mo-noel-night.webp'
};

export const FESTIVE_FOYER_ART = {
  day: '/images/home/foyer-noel-day.webp',
  night: '/images/home/foyer-noel-night.webp'
};

const INACTIVE_SEASON: FestiveSeasonInfo = {
  isActive: false,
  phase: null,
  targetNewYear: 0,
  eyebrowText: '',
  gateBadgeText: '',
  foyerHeadline: '',
  foyerSubline: '',
  colophonNote: '',
  gateArt: DEFAULT_GATE_ART,
  foyerArt: DEFAULT_FOYER_ART
};

const SNOW_PREF_KEY = 'litibook_festive_snow_enabled_v1';

/**
 * Xác định mùa lễ hội Giáng sinh & Năm mới hằng năm (01/12 -> hết 05/01).
 * Ngoài khoảng thời gian này, toàn bộ giao diện và tranh nền tự động trở về chế độ thường nhật.
 */
export function getFestiveSeasonInfo(now: Date = new Date()): FestiveSeasonInfo {
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1..12
  const day = now.getDate();

  // Giai đoạn 1: 01/12 -> 25/12 (Mùa Giáng sinh & hướng tới Năm mới)
  if (month === 12 && day <= 25) {
    const nextYear = year + 1;
    return {
      isActive: true,
      phase: 'christmas',
      targetNewYear: nextYear,
      eyebrowText: `Mùa Giáng sinh & Đón Năm mới ${nextYear}`,
      gateBadgeText: 'Giáng sinh ấm áp & Năm mới an lành trên Đồi Mơ',
      foyerHeadline: 'Giáng sinh an lành & mùa đông ấm áp trên Đồi Mơ',
      foyerSubline: 'Mời bạn và gia đình chọn một câu chuyện êm đềm bên ánh đèn đêm đông',
      colophonNote: `Mùa Giáng sinh ${year} – Năm mới ${nextYear}`,
      gateArt: FESTIVE_GATE_ART,
      foyerArt: FESTIVE_FOYER_ART
    };
  }

  // Giai đoạn 2: 26/12 -> 31/12 (Giao mùa khép lại năm cũ, đón Năm mới)
  if (month === 12 && day >= 26) {
    const nextYear = year + 1;
    return {
      isActive: true,
      phase: 'year_transition',
      targetNewYear: nextYear,
      eyebrowText: `Mùa Lễ hội Cuối năm · Đón ${nextYear}`,
      gateBadgeText: `Khép lại mùa đông ấm · Chào đón Năm mới ${nextYear}`,
      foyerHeadline: `Dư âm Giáng sinh ấm áp · Chào đón Năm mới ${nextYear}`,
      foyerSubline: 'Khép lại năm cũ bình yên cùng những trang sách ấm trước giờ ngủ',
      colophonNote: `Mùa Đông ${year} · Đón Năm mới ${nextYear}`,
      gateArt: FESTIVE_GATE_ART,
      foyerArt: FESTIVE_FOYER_ART
    };
  }

  // Giai đoạn 3: 01/01 -> 05/01 (Đầu Năm mới)
  if (month === 1 && day <= 5) {
    return {
      isActive: true,
      phase: 'new_year',
      targetNewYear: year,
      eyebrowText: `Chào Năm mới ${year} trên Đồi Mơ`,
      gateBadgeText: `Chúc mừng Năm mới ${year} ấm áp & an lành`,
      foyerHeadline: `Chúc mừng Năm mới ${year} bình an & ấm áp`,
      foyerSubline: 'Mở đầu năm mới bằng những đêm nghe và đọc sách thật êm đềm',
      colophonNote: `Chào Năm mới ${year}`,
      gateArt: FESTIVE_GATE_ART,
      foyerArt: FESTIVE_FOYER_ART
    };
  }

  return INACTIVE_SEASON;
}

export function useFestiveSeason(): FestiveSeasonInfo & {
  snowEnabled: boolean;
  toggleSnow: () => void;
} {
  const [season, setSeason] = useState<FestiveSeasonInfo>(INACTIVE_SEASON);
  const [snowEnabled, setSnowEnabled] = useState<boolean>(true);

  useEffect(() => {
    setSeason(getFestiveSeasonInfo(new Date()));
    try {
      const saved = sessionStorage.getItem(SNOW_PREF_KEY);
      if (saved === '0') {
        setSnowEnabled(false);
      }
    } catch {}
  }, []);

  const toggleSnow = useCallback(() => {
    setSnowEnabled((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(SNOW_PREF_KEY, next ? '1' : '0');
      } catch {}
      return next;
    });
  }, []);

  return {
    ...season,
    snowEnabled,
    toggleSnow
  };
}
