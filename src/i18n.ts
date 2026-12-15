import { UiLanguage } from "./types";

// [ID 1.4] 다국어(한국어 / 영어) UI 번역 테이블 및 로케일 리졸버
// -> 설정에서 '자동(옵시디언 언어 따라감) / 한국어 / English'를 선택할 수 있도록 모든 UI 문자열을 중앙 관리함.

export type ResolvedLang = "ko" | "en";

export function resolveUiLanguage(
  pref: UiLanguage,
  obsidianLang?: string
): ResolvedLang {
  if (pref === "ko" || pref === "en") return pref;
  if (obsidianLang) {
    return obsidianLang.toLowerCase().startsWith("ko") ? "ko" : "en";
  }
  try {
    if (typeof window !== "undefined") {
      const w = window as unknown as {
        moment?: { locale?: () => string };
      };
      const mLocale = w.moment?.locale?.();
      if (mLocale) {
        return mLocale.toLowerCase().startsWith("ko") ? "ko" : "en";
      }
    }
  } catch {
    // 테스트 환경 폴백
  }
  return "ko";
}

export interface UiStrings {
  lang: ResolvedLang;
  weekdaysSunFirst: string[];
  weekdaysMonFirst: string[];
  weekdaysShortByDow: string[];
  formatYearMonth: (year: number, month: number) => string;
  formatMonthFirst: (month: number) => string;
  formatPopoverDate: (year: number, month: number, day: number, dow: number) => string;
  // 탭 바 & 툴바
  allTabsLabel: string;
  allTabsTooltip: string;
  allFilterLabel: string;
  allFilterShowAll: string;
  addFolderBtn: string;
  addFolderAria: string;
  editTabAria: string;
  prevMonthAria: string;
  nextMonthAria: string;
  todayBtn: string;
  todayTooltip: string;
  monthlyBtn: string;
  yearlyBtn: string;
  formatMonthlyTooltip: (year: number, month: number) => string;
  formatYearlyTooltip: (year: number) => string;
  formatMonthlyPopoverTitle: (year: number, month: number) => string;
  formatYearlyPopoverTitle: (year: number) => string;
  searchPlaceholder: string;
  searchTooltip: string;
  searchNoMatches: string;
  colorPaletteTooltip: string;
  undoLabel: string;
  redoLabel: string;
  recurringBtn: string;
  recurringTooltip: string;
  holidayBtn: string;
  holidayTooltip: string;
  // 색상 이름
  colorLabels: Record<string, string>;
  // 컨텍스트 메뉴
  ctxEditPopover: string;
  ctxBatchEdit: (count: number) => string;
  ctxOpenAsNote: string;
  ctxCopy: string;
  ctxCut: string;
  ctxPaste: string;
  ctxDelete: string;
  ctxCarryTomorrow: string;
  ctxCarryNextBizDay: string;
  ctxBgColorPrefix: string;
  ctxAddRecurringFromDate: string;
  ctxEditTab: string;
  ctxDeleteTab: string;
  ctxMarkDone: string;
  ctxMarkUndone: string;
  ctxHideThisDate: string;
  ctxEditRecurring: string;
  // 팝오버 & 일괄 입력
  sizeSmall: string;
  sizeMedium: string;
  sizeLarge: string;
  sizeFullscreen: string;
  saveHintMac: string;
  saveHintWin: string;
  applyHintMac: string;
  applyHintWin: string;
  openInTabAria: string;
  saveCloseAria: string;
  closeAria: string;
  fmtTask: string;
  fmtTaskTip: string;
  fmtBulletTip: string;
  fmtTimeTip: string;
  fmtLinkTip: string;
  fmtDividerTip: string;
  fmtHighlightTip: string;
  batchTitle: (count: number) => string;
  batchApplyBtn: (dateCount: number, tabCount: number) => string;
  batchCancelBtn: string;
  batchColorKeep: string;
  batchTargetCalendars: string;
  batchSelectAllCalendars: string;
  batchMultiCalendarBtn: string;
  batchMultiCalendarTip: string;
  batchSelectOneNotice: string;
  batchPlaceholder: string;
  batchAppliedNotice: (dateCount: number, tabCount: number) => string;
  ctxMultiCalendarInput: string;
  // 알림(Notice)
  noticeCopied: (total: number, nonEmpty: number) => string;
  noticeCut: (count: number) => string;
  noticePasted: (count: number) => string;
  noticeDeleted: (count: number) => string;
  noticeUndo: (label: string) => string;
  noticeRedo: (label: string) => string;
  noticeNoIncompleteTasks: string;
  noticeCarriedTasks: (count: number, targetDate: string) => string;
  noticeDroppedSingle: (date: string, link: string) => string;
  noticeDroppedMulti: (date: string, count: number) => string;
  noticeTabAdded: (name: string) => string;
  // 설정
  settingsTitle: string;
  settingLangName: string;
  settingLangDesc: string;
  settingLangAuto: string;
  settingWeekStartName: string;
  settingWeekStartDesc: string;
  settingWeekStartSun: string;
  settingWeekStartMon: string;
  settingWeeksPerViewName: string;
  settingWeeksPerViewDesc: string;
  settingLunarName: string;
  settingLunarDesc: string;
  settingLunarPeriodic: string;
  settingLunarAlways: string;
  settingLunarOff: string;
  settingAnnivName: string;
  settingAnnivDesc: string;
  settingHolidaySection: string;
  settingCountryName: string;
  settingLoadAllCountries: string;
  settingLocalHolidayName: string;
  settingLocalHolidayDesc: string;
  settingCacheManage: (country: string) => string;
  settingResyncBtn: string;
  settingClearCacheBtn: string;
  settingTabsSection: string;
  settingEditBtn: string;
  settingAddTabName: string;
  settingAddTabDesc: string;
  settingAddTabBtn: string;
  settingRecurringSection: string;
  settingOpenBtn: string;
  // 모달 공통
  modalSave: string;
  modalCancel: string;
  modalDelete: string;
  modalAdd: string;
  modalTabAddTitle: string;
  modalTabEditTitle: string;
  modalRecurringTitle: string;
  modalHolidayTitle: string;
  // 명령어 (Command palette)
  cmdOpenOrFocus: string;
  cmdToggleView: string;
  cmdOpenTodayPopover: string;
  cmdManageRecurring: string;
  cmdManageHolidays: string;
  // 플러그인 알림
  noticeHolidaysCached: (code: string, years: number) => string;
  noticeHolidaysFailed: (code: string) => string;
  noticeTabPathUpdated: (name: string, path: string) => string;
  noticeTabPathsUpdated: (count: number) => string;
  // 실행 취소 기록 라벨
  historyAddLinks: string;
  historyPaste: string;
  historyDelete: string;
  // 팝오버
  resizeAria: string;
  memoPlaceholder: string;
  lunarPrefix: string;
  // 국가 선택
  countryKR: string;
  countryNone: string;
  // 반복 일정 요약
  describeDaily: string;
  describeWeekly: (days: string[]) => string;
  describeMonthly: (day: number) => string;
  describeYearly: (month: number, day: number) => string;
  describeBizEvery: string;
  describeBizLast: string;
  describeBizNthFromEnd: (n: number) => string;
  describeBizNth: (n: number) => string;
  // 폴더 탭 모달
  tabVaultRoot: string;
  tabDefaultNewName: string;
  tabFallbackName: string;
  tabPreview: (daily: string, monthly: string, yearly: string) => string;
  tabNameName: string;
  tabNameDesc: string;
  tabNamePlaceholder: string;
  tabDailyFolderName: string;
  tabDailyFolderDesc: string;
  tabDailyFolderPlaceholder: string;
  tabBrowseBtn: string;
  tabPickDailyFolder: string;
  tabEmptyFolderName: string;
  tabEmptyFolderDesc: string;
  tabEmptyFolderCreate: string;
  tabEmptyFolderRoot: string;
  tabDateFormatName: string;
  tabDateFormatDesc: string;
  tabMonthlyFolderName: string;
  tabMonthlyFolderDesc: string;
  tabMonthlyFolderPlaceholder: string;
  tabPickMonthlyFolder: string;
  tabYearlyFolderName: string;
  tabYearlyFolderDesc: string;
  tabYearlyFolderPlaceholder: string;
  tabPickYearlyFolder: string;
  tabImportDailyName: string;
  tabImportDailyDesc: (folder: string, format: string) => string;
  tabImportBtn: string;
  tabDailyNotesDefaultName: string;
  noticeDailyImported: string;
  tabImportPeriodicName: string;
  tabImportPeriodicDesc: (monthly: string, yearly: string) => string;
  noticePeriodicImported: string;
  // 반복 일정 모달
  recListHeading: (count: number) => string;
  recEmpty: string;
  recScopeAll: string;
  recScopeSpecific: string;
  recTitleName: string;
  recTitlePlaceholder: string;
  recWeekdaysName: string;
  recDayOfMonthName: string;
  recDayOfMonthDesc: string;
  recYearlyName: string;
  recYearlyDesc: string;
  monthPlaceholder: string;
  dayPlaceholder: string;
  recBizRuleName: string;
  recBizRuleDesc: string;
  recBizEvery: string;
  recBizNth: string;
  recBizLast: string;
  recBizNthName: string;
  recFrequencyName: string;
  freqDaily: string;
  freqWeekly: string;
  freqMonthly: string;
  freqYearly: string;
  freqBusinessDay: string;
  recScopeName: string;
  recScopeThisTab: string;
  recTargetTabName: string;
  recDatesName: string;
  recColorName: string;
  recCancelEdit: string;
  recSaveEdit: string;
  recAddBtn: string;
  noticeRecTitleRequired: string;
  noticeRecWeekdayRequired: string;
  noticeRecUpdated: string;
  noticeRecAdded: string;
  // 휴일 모달
  hcCountryName: string;
  hcDescKR: string;
  hcDescNone: string;
  hcDescCached: (years: string[]) => string;
  hcLoadAllBtn: string;
  hcLoadAllTip: string;
  noticeCountriesLoaded: (count: number) => string;
  noticeCountriesFailed: string;
  hcAddHeading: string;
  hcNameName: string;
  hcNamePlaceholder: string;
  hcMonthDayName: string;
  hcYearName: string;
  hcYearDesc: string;
  hcYearPlaceholder: string;
  hcLunarName: string;
  hcIsHolidayName: string;
  hcIsHolidayDesc: string;
  noticeNameRequired: string;
  hcListHeading: (count: number) => string;
  hcEmpty: string;
  hcItemSummary: (
    year: number | undefined,
    isLunar: boolean | undefined,
    month: number,
    day: number,
    isHoliday: boolean | undefined
  ) => string;
}

const EN_MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

const KO_STRINGS: UiStrings = {
  lang: "ko",
  weekdaysSunFirst: ["일", "월", "화", "수", "목", "금", "토"],
  weekdaysMonFirst: ["월", "화", "수", "목", "금", "토", "일"],
  weekdaysShortByDow: ["일", "월", "화", "수", "목", "금", "토"],
  formatYearMonth: (y, m) => `${y}년 ${m}월`,
  formatMonthFirst: (m) => `${m}월 1일`,
  formatPopoverDate: (y, m, d, dow) =>
    `${y}년 ${m}월 ${d}일 (${["일", "월", "화", "수", "목", "금", "토"][dow]})`,
  allTabsLabel: "전체",
  allTabsTooltip: "모든 폴더 탭의 메모를 한 화면에 합쳐 보기",
  allFilterLabel: "표시 달력",
  allFilterShowAll: "모두 켜기",
  addFolderBtn: "폴더 추가",
  addFolderAria: "새 폴더 탭 추가",
  editTabAria: "탭 설정 편집",
  prevMonthAria: "이전 달",
  nextMonthAria: "다음 달",
  todayBtn: "오늘",
  todayTooltip: "오늘 날짜로 이동 (T)",
  monthlyBtn: "월간",
  yearlyBtn: "연간",
  formatMonthlyTooltip: (y, m) => `${y}년 ${m}월 월간 메모 열기`,
  formatYearlyTooltip: (y) => `${y}년 연간 메모 열기`,
  formatMonthlyPopoverTitle: (y, m) => `${y}년 ${m}월 월간 메모`,
  formatYearlyPopoverTitle: (y) => `${y}년 연간 메모`,
  searchPlaceholder: "메모 검색... (Enter 다음 · Esc 닫기)",
  searchTooltip: "캘린더 노트 검색 (Cmd/Ctrl + F)",
  searchNoMatches: "결과 없음",
  colorPaletteTooltip: "선택된 셀 배경색 변경",
  undoLabel: "실행 취소",
  redoLabel: "다시 실행",
  recurringBtn: "반복 일정",
  recurringTooltip: "반복 일정 등록 및 관리",
  holidayBtn: "휴일",
  holidayTooltip: "국가 공휴일 · 커스텀 휴일 관리",
  colorLabels: {
    "": "색상 없음",
    rose: "로즈",
    amber: "앰버",
    yellow: "옐로우",
    green: "그린",
    teal: "틸",
    blue: "블루",
    purple: "퍼플",
    gray: "그레이",
  },
  ctxEditPopover: "팝오버로 편집 (Enter)",
  ctxBatchEdit: (n) => `선택한 ${n}개 날짜 공통 입력 (Enter)`,
  ctxOpenAsNote: "노트 탭으로 열기",
  ctxCopy: "선택 셀 복사",
  ctxCut: "선택 셀 잘라내기 (Cut)",
  ctxPaste: "선택 셀에 이어붙이기",
  ctxDelete: "선택 셀 내용 삭제",
  ctxCarryTomorrow: "미완료 할 일 내일로 이월",
  ctxCarryNextBizDay: "미완료 할 일 다음 영업일로 이월",
  ctxBgColorPrefix: "배경색",
  ctxAddRecurringFromDate: "이 날짜부터 반복 일정 추가",
  ctxEditTab: "탭 편집",
  ctxDeleteTab: "탭 삭제",
  ctxMarkDone: "완료 표시",
  ctxMarkUndone: "완료 해제",
  ctxHideThisDate: "이 날짜에서만 숨기기",
  ctxEditRecurring: "반복 일정 편집",
  sizeSmall: "소",
  sizeMedium: "중",
  sizeLarge: "대",
  sizeFullscreen: "전체",
  saveHintMac: "⌘+Enter 저장 · Esc 취소",
  saveHintWin: "Ctrl+Enter 저장 · Esc 취소",
  applyHintMac: "⌘+Enter 적용 · 바깥 클릭 취소",
  applyHintWin: "Ctrl+Enter 적용 · 바깥 클릭 취소",
  openInTabAria: "노트 탭으로 열기",
  saveCloseAria: "저장 후 닫기",
  closeAria: "닫기",
  fmtTask: "할 일",
  fmtTaskTip: "체크박스 추가/전환 (- [ ] )",
  fmtBulletTip: "글머리 기호 추가/해제 (- )",
  fmtTimeTip: "현재 시간 삽입 (HH:MM )",
  fmtLinkTip: "위키링크 삽입 ([[ ]])",
  fmtDividerTip: "구분선 삽입 (---)",
  fmtHighlightTip: "선택 텍스트 하이라이트 감싸기",
  batchTitle: (n) => (n === 1 ? "여러 달력 동시 입력" : `${n}개 날짜 공통 입력`),
  batchApplyBtn: (d, t) =>
    t > 1 ? `${d}일 · ${t}개 달력에 적용` : `${d}개 날짜에 적용`,
  batchCancelBtn: "취소",
  batchColorKeep: "배경색 유지",
  batchTargetCalendars: "대상 달력",
  batchSelectAllCalendars: "전체",
  batchMultiCalendarBtn: "동시 입력",
  batchMultiCalendarTip: "여러 달력에 같은 내용을 한 번에 추가",
  batchSelectOneNotice: "적용할 달력을 하나 이상 선택해 주세요.",
  batchPlaceholder: "선택한 날짜·달력들에 공통으로 추가할 내용을 입력하세요...",
  batchAppliedNotice: (d, t) =>
    t > 1
      ? `${d}개 날짜 · ${t}개 달력에 공통 내용을 적용했습니다.`
      : `${d}개 날짜에 공통 내용을 적용했습니다.`,
  ctxMultiCalendarInput: "여러 달력에 동시 입력",
  noticeCopied: (total, nonEmpty) =>
    nonEmpty > 0
      ? `${total}개 셀(메모 ${nonEmpty}개) 복사됨`
      : `${total}개 빈 셀 복사됨`,
  noticeCut: (n) => `${n}개 날짜 내용 잘라내기 완료`,
  noticePasted: (n) => `${n}개 날짜에 내용 추가 완료`,
  noticeDeleted: (n) => `${n}개 날짜 메모 삭제됨`,
  noticeUndo: (label) => `실행 취소: ${label}`,
  noticeRedo: (label) => `다시 실행: ${label}`,
  noticeNoIncompleteTasks: "이월할 미완료 체크박스(- [ ])가 없습니다.",
  noticeCarriedTasks: (n, target) =>
    `미완료 할 일 ${n}개를 ${target}(으)로 이월했습니다.`,
  noticeDroppedSingle: (date, link) => `${date}에 ${link} 링크 추가됨`,
  noticeDroppedMulti: (date, n) => `${date}에 ${n}개 노트 링크 추가됨`,
  noticeTabAdded: (name) => `"${name}" 캘린더 탭이 추가되었습니다.`,
  settingsTitle: "Calendar Note 설정",
  settingLangName: "표시 언어 (Language)",
  settingLangDesc: "플러그인 UI 언어를 선택합니다.",
  settingLangAuto: "자동 (옵시디언 언어 따라감)",
  settingWeekStartName: "주 시작 요일",
  settingWeekStartDesc: "달력의 첫 번째 열에 표시할 요일을 선택합니다.",
  settingWeekStartSun: "일요일 시작 (일~토)",
  settingWeekStartMon: "월요일 시작 (월~일)",
  settingWeeksPerViewName: "한 화면에 표시할 주(Row) 수",
  settingWeeksPerViewDesc: "연속 스크롤 캘린더 뷰포트 높이에 맞춰 표시되는 기본 주 수입니다.",
  settingLunarName: "음력 날짜 표시",
  settingLunarDesc: "오프라인 내장 음력 엔진으로 음력 날짜를 셀 상단에 표시합니다.",
  settingLunarPeriodic: "매월 음력 1일 · 15일 표시 (권장)",
  settingLunarAlways: "매일 표시",
  settingLunarOff: "표시 안 함",
  settingAnnivName: "한국 주요 기념일 표시",
  settingAnnivDesc: "공휴일 국가가 대한민국(KR)일 때 어버이날, 스승의날 등 주요 기념일을 표시합니다.",
  settingHolidaySection: "국가별 공휴일 (Holidays by Country)",
  settingCountryName: "공휴일 국가 선택",
  settingLoadAllCountries: "전체 국가(110+) 불러오기",
  settingLocalHolidayName: "해외 공휴일 현지어 이름 사용",
  settingLocalHolidayDesc: "켜면 현지어(예: 元日), 끄면 영문명(예: New Year's Day)으로 표시합니다.",
  settingCacheManage: (c) => `${c} 공휴일 캐시 관리`,
  settingResyncBtn: "지금 다시 동기화",
  settingClearCacheBtn: "캐시 비우기",
  settingTabsSection: "캘린더 폴더 탭",
  settingEditBtn: "편집",
  settingAddTabName: "새 폴더 탭 추가",
  settingAddTabDesc: "다른 폴더의 날짜 노트들을 별도 탭으로 전환해 볼 수 있습니다.",
  settingAddTabBtn: "폴더 탭 추가",
  settingRecurringSection: "반복 일정 및 커스텀 휴일",
  settingOpenBtn: "열기",
  modalSave: "저장",
  modalCancel: "취소",
  modalDelete: "삭제",
  modalAdd: "추가",
  modalTabAddTitle: "새 폴더 탭 추가",
  modalTabEditTitle: "캘린더 폴더 탭 편집",
  modalRecurringTitle: "반복 일정 관리",
  modalHolidayTitle: "국가 공휴일 · 커스텀 휴일 관리",
  cmdOpenOrFocus: "캘린더 노트 열기 / 화면으로 이동",
  cmdToggleView: "캘린더 노트 열기/닫기 (토글)",
  cmdOpenTodayPopover: "오늘 날짜 노트 팝오버 바로 열기",
  cmdManageRecurring: "반복 일정 관리 열기",
  cmdManageHolidays: "커스텀 휴일 · 기념일 관리 열기",
  noticeHolidaysCached: (code, n) =>
    `${code} 공휴일 ${n}개 연도를 로컬에 저장했습니다. (이후 오프라인 동작)`,
  noticeHolidaysFailed: (code) =>
    `${code} 공휴일 정보를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.`,
  noticeTabPathUpdated: (name, path) =>
    `Calendar Note: "${name}" 탭 경로가 "${path}"(으)로 자동 업데이트되었습니다.`,
  noticeTabPathsUpdated: (n) =>
    `Calendar Note: ${n}개 탭의 폴더 경로가 자동 업데이트되었습니다.`,
  historyAddLinks: "노트 링크 추가",
  historyPaste: "붙여넣기(추가)",
  historyDelete: "셀 삭제",
  resizeAria: "창 크기 조절",
  memoPlaceholder: "메모를 입력하세요...",
  lunarPrefix: "음",
  countryKR: "대한민국 (South Korea · 내장 오프라인)",
  countryNone: "공휴일 표시 안 함 (None)",
  describeDaily: "매일",
  describeWeekly: (days) => (days.length > 0 ? `매주 ${days.join("·")}` : "매주"),
  describeMonthly: (d) => `매월 ${d}일`,
  describeYearly: (m, d) => `매년 ${m}월 ${d}일`,
  describeBizEvery: "매 영업일",
  describeBizLast: "매월 마지막 영업일",
  describeBizNthFromEnd: (n) => `매월 끝에서 ${n}번째 영업일`,
  describeBizNth: (n) => `매월 ${n}번째 영업일`,
  tabVaultRoot: "(볼트 최상단 루트)",
  tabDefaultNewName: "새 캘린더",
  tabFallbackName: "캘린더",
  tabPreview: (d, m, y) => `일간: ${d}\n월간: ${m}\n연간: ${y}`,
  tabNameName: "탭 이름",
  tabNameDesc: "캘린더 상단 탭 바에 표시될 이름 (예: 업무, 일기, 프로젝트)",
  tabNamePlaceholder: "예: 업무",
  tabDailyFolderName: "일간 폴더 경로",
  tabDailyFolderDesc:
    "날짜별 .md 파일이 저장·조회될 볼트 내 경로 (비워두면 아래 미입력 옵션을 따름)",
  tabDailyFolderPlaceholder: "예: Daily Notes 또는 Work/Calendar (비워두기 가능)",
  tabBrowseBtn: "선택",
  tabPickDailyFolder: "일간 메모 폴더 선택...",
  tabEmptyFolderName: "폴더 경로 미입력 시 위치",
  tabEmptyFolderDesc:
    "폴더 경로를 비워두었을 때 볼트 최상단에 바로 저장할지, 탭 이름으로 새 폴더를 만들지 선택합니다.",
  tabEmptyFolderCreate: "볼트 상단에 탭 이름으로 새 폴더 생성",
  tabEmptyFolderRoot: "볼트 최상단(루트)에 바로 저장",
  tabDateFormatName: "날짜 파일명 포맷",
  tabDateFormatDesc:
    "옵시디언 데일리 노트 호환 Moment 포맷 (예: YYYY-MM-DD, YYYY/MM/YYYY-MM-DD, YYYY-MM-DD (ddd))",
  tabMonthlyFolderName: "월간 메모 폴더 (선택)",
  tabMonthlyFolderDesc:
    "YYYY-MM.md 저장 폴더. 비워두면 일간 폴더 하위 Monthly 폴더를 자동 사용합니다.",
  tabMonthlyFolderPlaceholder: "비워두면 자동 (<탭 폴더>/Monthly)",
  tabPickMonthlyFolder: "월간 메모 폴더 선택...",
  tabYearlyFolderName: "연간 메모 폴더 (선택)",
  tabYearlyFolderDesc:
    "YYYY.md 저장 폴더. 비워두면 일간 폴더 하위 Yearly 폴더를 자동 사용합니다.",
  tabYearlyFolderPlaceholder: "비워두면 자동 (<탭 폴더>/Yearly)",
  tabPickYearlyFolder: "연간 메모 폴더 선택...",
  tabImportDailyName: "옵시디언 데일리 노트 설정 가져오기",
  tabImportDailyDesc: (folder, format) =>
    `현재 데일리 노트: 폴더 "${folder || "(루트)"}" / 포맷 "${format}"`,
  tabImportBtn: "불러오기",
  tabDailyNotesDefaultName: "데일리 노트",
  noticeDailyImported: "데일리 노트 설정을 불러왔습니다.",
  tabImportPeriodicName: "Periodic Notes 월간/연간 폴더 가져오기",
  tabImportPeriodicDesc: (m, y) =>
    `월간: "${m || "(미설정)"}" · 연간: "${y || "(미설정)"}"`,
  noticePeriodicImported: "Periodic Notes 월간/연간 폴더를 불러왔습니다.",
  recListHeading: (n) => `등록된 반복 일정 (${n})`,
  recEmpty: "등록된 반복 일정이 없습니다. 위에서 새 반복 일정을 추가해 보세요.",
  recScopeAll: "모든 탭 공통",
  recScopeSpecific: "특정 탭",
  recTitleName: "일정 제목",
  recTitlePlaceholder: "예: 주간 회의, 급여일, 월세 납부",
  recWeekdaysName: "반복 요일",
  recDayOfMonthName: "매월 일자 (1~31)",
  recDayOfMonthDesc: "31일 설정 시 2월·4월 등 짧은 달에는 해당 월의 말일에 표시됩니다.",
  recYearlyName: "매년 월 / 일",
  recYearlyDesc:
    "생일·기념일·연간 갱신일 등에 사용합니다. (2월 29일은 평년에 2월 28일로 보정)",
  monthPlaceholder: "월 (1~12)",
  dayPlaceholder: "일 (1~31)",
  recBizRuleName: "영업일 규칙",
  recBizRuleDesc:
    "토·일요일과 선택한 국가의 공휴일, 커스텀 공휴일을 자동 제외합니다.",
  recBizEvery: "매 영업일 (평일 중 공휴일 제외)",
  recBizNth: "매월 N번째 영업일",
  recBizLast: "매월 마지막 영업일",
  recBizNthName: "N번째 영업일 (1~23)",
  recFrequencyName: "반복 주기",
  freqDaily: "매일",
  freqWeekly: "매주 (요일 지정)",
  freqMonthly: "매월 (일자 지정)",
  freqYearly: "매년 (월·일 지정)",
  freqBusinessDay: "영업일 기준",
  recScopeName: "표시 범위",
  recScopeThisTab: "현재 탭 전용",
  recTargetTabName: "대상 폴더 탭",
  recDatesName: "시작일 / 종료일 (선택)",
  recColorName: "배지 색상",
  recCancelEdit: "편집 취소",
  recSaveEdit: "수정 저장",
  recAddBtn: "반복 일정 추가",
  noticeRecTitleRequired: "일정 제목을 입력해 주세요.",
  noticeRecWeekdayRequired: "반복 요일을 하나 이상 선택해 주세요.",
  noticeRecUpdated: "반복 일정을 수정했습니다.",
  noticeRecAdded: "반복 일정을 추가했습니다.",
  hcCountryName: "공휴일 국가 (Holiday Country)",
  hcDescKR: "대한민국 — 내장 오프라인 공휴일·음력 사용 중",
  hcDescNone: "국가 공휴일 꺼짐 (아래 커스텀 휴일만 표시)",
  hcDescCached: (years) =>
    `해외 공휴일 로컬 캐시 (${years.length > 0 ? years.join(", ") : "동기화 대기"})`,
  hcLoadAllBtn: "110+ 국가",
  hcLoadAllTip: "전 세계 110개국 이상 전체 목록 불러오기",
  noticeCountriesLoaded: (n) => `${n}개 국가 목록을 불러왔습니다.`,
  noticeCountriesFailed: "전체 국가 목록을 불러오지 못했습니다.",
  hcAddHeading: "커스텀 휴일 · 기념일 추가",
  hcNameName: "이름",
  hcNamePlaceholder: "예: 창립기념일, 어머니 생신",
  hcMonthDayName: "월 / 일",
  hcYearName: "특정 연도 (선택)",
  hcYearDesc: "비워두면 매년 반복 적용됩니다. 임시공휴일 등은 연도를 입력하세요.",
  hcYearPlaceholder: "예: 2026 (비워두면 매년)",
  hcLunarName: "음력 날짜",
  hcIsHolidayName: "휴일(빨간 날)로 취급",
  hcIsHolidayDesc: "끄면 기념일로 표시되며 영업일 계산에서 제외되지 않습니다.",
  noticeNameRequired: "이름을 입력해 주세요.",
  hcListHeading: (n) => `등록된 항목 (${n})`,
  hcEmpty: "등록된 커스텀 휴일/기념일이 없습니다.",
  hcItemSummary: (year, isLunar, month, day, isHoliday) =>
    `${year ? `${year}년` : "매년"} ${isLunar ? "음력" : "양력"} ${month}월 ${day}일 · ${
      isHoliday ? "휴일" : "기념일"
    }`,
};

const EN_STRINGS: UiStrings = {
  lang: "en",
  weekdaysSunFirst: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  weekdaysMonFirst: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  weekdaysShortByDow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  formatYearMonth: (y, m) => `${EN_MONTHS_SHORT[m - 1]} ${y}`,
  formatMonthFirst: (m) => `${EN_MONTHS_SHORT[m - 1]} 1`,
  formatPopoverDate: (y, m, d, dow) =>
    `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][dow]}, ${EN_MONTHS_SHORT[m - 1]} ${d}, ${y}`,
  allTabsLabel: "All",
  allTabsTooltip: "Show memos from all folder tabs combined",
  allFilterLabel: "Calendars",
  allFilterShowAll: "Show All",
  addFolderBtn: "Add Folder",
  addFolderAria: "Add new folder tab",
  editTabAria: "Edit tab settings",
  prevMonthAria: "Previous month",
  nextMonthAria: "Next month",
  todayBtn: "Today",
  todayTooltip: "Jump to today (T)",
  monthlyBtn: "Monthly",
  yearlyBtn: "Yearly",
  formatMonthlyTooltip: (y, m) =>
    `Open monthly memo for ${EN_MONTHS_SHORT[m - 1]} ${y}`,
  formatYearlyTooltip: (y) => `Open yearly memo for ${y}`,
  formatMonthlyPopoverTitle: (y, m) =>
    `${EN_MONTHS_SHORT[m - 1]} ${y} · Monthly`,
  formatYearlyPopoverTitle: (y) => `${y} · Yearly`,
  searchPlaceholder: "Search memos... (Enter next · Esc close)",
  searchTooltip: "Search calendar notes (Cmd/Ctrl + F)",
  searchNoMatches: "No matches",
  colorPaletteTooltip: "Set background color for selected cells",
  undoLabel: "Undo",
  redoLabel: "Redo",
  recurringBtn: "Recurring",
  recurringTooltip: "Manage recurring schedules",
  holidayBtn: "Holidays",
  holidayTooltip: "Country & custom holidays",
  colorLabels: {
    "": "None",
    rose: "Rose",
    amber: "Amber",
    yellow: "Yellow",
    green: "Green",
    teal: "Teal",
    blue: "Blue",
    purple: "Purple",
    gray: "Gray",
  },
  ctxEditPopover: "Edit in Popover (Enter)",
  ctxBatchEdit: (n) => `Batch edit ${n} selected dates (Enter)`,
  ctxOpenAsNote: "Open as Note Tab",
  ctxCopy: "Copy Selected Cells",
  ctxCut: "Cut Selected Cells",
  ctxPaste: "Paste (Append) to Selection",
  ctxDelete: "Clear Selected Cells",
  ctxCarryTomorrow: "Move Incomplete Tasks to Tomorrow",
  ctxCarryNextBizDay: "Move Incomplete Tasks to Next Business Day",
  ctxBgColorPrefix: "Color",
  ctxAddRecurringFromDate: "Add Recurring Event from Here",
  ctxEditTab: "Edit Tab",
  ctxDeleteTab: "Delete Tab",
  ctxMarkDone: "Mark Completed",
  ctxMarkUndone: "Mark Incomplete",
  ctxHideThisDate: "Hide on This Date Only",
  ctxEditRecurring: "Edit Recurring Event",
  sizeSmall: "S",
  sizeMedium: "M",
  sizeLarge: "L",
  sizeFullscreen: "Full",
  saveHintMac: "⌘+Enter Save · Esc Cancel",
  saveHintWin: "Ctrl+Enter Save · Esc Cancel",
  applyHintMac: "⌘+Enter Apply · Click outside to cancel",
  applyHintWin: "Ctrl+Enter Apply · Click outside to cancel",
  openInTabAria: "Open in note tab",
  saveCloseAria: "Save and close",
  closeAria: "Close",
  fmtTask: "Task",
  fmtTaskTip: "Toggle task checkbox (- [ ] )",
  fmtBulletTip: "Toggle bullet list (- )",
  fmtTimeTip: "Insert current time (HH:MM )",
  fmtLinkTip: "Insert wikilink ([[ ]])",
  fmtDividerTip: "Insert divider (---)",
  fmtHighlightTip: "Wrap selection with color highlight",
  batchTitle: (n) =>
    n === 1 ? "Multi-Calendar Entry" : `Batch Edit (${n} dates)`,
  batchApplyBtn: (d, t) =>
    t > 1 ? `Apply (${d}d · ${t} cal)` : `Apply to ${d} dates`,
  batchCancelBtn: "Cancel",
  batchColorKeep: "Keep color",
  batchTargetCalendars: "Calendars",
  batchSelectAllCalendars: "All",
  batchMultiCalendarBtn: "Multi-Cal",
  batchMultiCalendarTip: "Add the same memo to multiple calendars at once",
  batchSelectOneNotice: "Please select at least one calendar.",
  batchPlaceholder: "Write common memo to append to selected dates & calendars...",
  batchAppliedNotice: (d, t) =>
    t > 1
      ? `Applied memo to ${d} date(s) across ${t} calendars.`
      : `Applied common memo to ${d} date(s).`,
  ctxMultiCalendarInput: "Add to Multiple Calendars",
  noticeCopied: (total, nonEmpty) =>
    nonEmpty > 0
      ? `Copied ${total} cells (${nonEmpty} with notes)`
      : `Copied ${total} empty cells`,
  noticeCut: (n) => `Cut content from ${n} dates`,
  noticePasted: (n) => `Appended content to ${n} dates`,
  noticeDeleted: (n) => `Cleared ${n} dates`,
  noticeUndo: (label) => `Undo: ${label}`,
  noticeRedo: (label) => `Redo: ${label}`,
  noticeNoIncompleteTasks: "No incomplete tasks (- [ ]) to move.",
  noticeCarriedTasks: (n, target) => `Moved ${n} incomplete task(s) to ${target}.`,
  noticeDroppedSingle: (date, link) => `Linked ${link} to ${date}`,
  noticeDroppedMulti: (date, n) => `Linked ${n} notes to ${date}`,
  noticeTabAdded: (name) => `Added calendar tab "${name}".`,
  settingsTitle: "Calendar Note Settings",
  settingLangName: "Interface Language",
  settingLangDesc: "Choose the language for Calendar Note UI.",
  settingLangAuto: "Auto (Follow Obsidian)",
  settingWeekStartName: "First Day of Week",
  settingWeekStartDesc: "Choose which weekday appears in the first column.",
  settingWeekStartSun: "Sunday (Sun–Sat)",
  settingWeekStartMon: "Monday (Mon–Sun)",
  settingWeeksPerViewName: "Visible Weeks per Screen",
  settingWeeksPerViewDesc: "Number of week rows sized to fit the viewport height.",
  settingLunarName: "Lunar Calendar Display",
  settingLunarDesc: "Display Korean lunar dates offline in cell headers.",
  settingLunarPeriodic: "1st & 15th of Lunar Month",
  settingLunarAlways: "Every Day",
  settingLunarOff: "Off",
  settingAnnivName: "Korean Observances",
  settingAnnivDesc: "Show major Korean observances when country is set to South Korea (KR).",
  settingHolidaySection: "Holidays by Country",
  settingCountryName: "Holiday Country",
  settingLoadAllCountries: "Load All (110+)",
  settingLocalHolidayName: "Use Local Holiday Names",
  settingLocalHolidayDesc: "Show native names (e.g. 元日) instead of English names.",
  settingCacheManage: (c) => `${c} Holiday Cache`,
  settingResyncBtn: "Re-sync Now",
  settingClearCacheBtn: "Clear Cache",
  settingTabsSection: "Calendar Folder Tabs",
  settingEditBtn: "Edit",
  settingAddTabName: "Add Folder Tab",
  settingAddTabDesc: "Connect another vault folder as a switchable calendar tab.",
  settingAddTabBtn: "Add Tab",
  settingRecurringSection: "Recurring Events & Custom Holidays",
  settingOpenBtn: "Open",
  modalSave: "Save",
  modalCancel: "Cancel",
  modalDelete: "Delete",
  modalAdd: "Add",
  modalTabAddTitle: "Add Folder Tab",
  modalTabEditTitle: "Edit Folder Tab",
  modalRecurringTitle: "Recurring Events",
  modalHolidayTitle: "Country & Custom Holidays",
  cmdOpenOrFocus: "Open calendar / go to calendar",
  cmdToggleView: "Toggle calendar open/closed",
  cmdOpenTodayPopover: "Open today's note popover",
  cmdManageRecurring: "Manage recurring events",
  cmdManageHolidays: "Manage custom holidays & anniversaries",
  noticeHolidaysCached: (code, n) =>
    `Saved ${n} year(s) of ${code} holidays locally (works offline from now on).`,
  noticeHolidaysFailed: (code) =>
    `Couldn't load ${code} holidays. Please check your internet connection.`,
  noticeTabPathUpdated: (name, path) =>
    `Calendar Note: Tab "${name}" folder was updated to "${path}".`,
  noticeTabPathsUpdated: (n) =>
    `Calendar Note: Folder paths for ${n} tabs were updated.`,
  historyAddLinks: "Add note links",
  historyPaste: "Paste (append)",
  historyDelete: "Clear cells",
  resizeAria: "Resize window",
  memoPlaceholder: "Write a memo...",
  lunarPrefix: "Lunar",
  countryKR: "South Korea (built-in, offline)",
  countryNone: "No country holidays",
  describeDaily: "Daily",
  describeWeekly: (days) => (days.length > 0 ? `Weekly on ${days.join(", ")}` : "Weekly"),
  describeMonthly: (d) => `Monthly on day ${d}`,
  describeYearly: (m, d) => `Yearly on ${EN_MONTHS_SHORT[m - 1] ?? m} ${d}`,
  describeBizEvery: "Every business day",
  describeBizLast: "Last business day of the month",
  describeBizNthFromEnd: (n) => `${ordinal(n)}-to-last business day of the month`,
  describeBizNth: (n) => `${ordinal(n)} business day of the month`,
  tabVaultRoot: "(Vault root)",
  tabDefaultNewName: "New Calendar",
  tabFallbackName: "Calendar",
  tabPreview: (d, m, y) => `Daily: ${d}\nMonthly: ${m}\nYearly: ${y}`,
  tabNameName: "Tab name",
  tabNameDesc: "Name shown in the calendar's tab bar (e.g. Work, Journal, Projects)",
  tabNamePlaceholder: "e.g. Work",
  tabDailyFolderName: "Daily notes folder",
  tabDailyFolderDesc:
    "Vault folder where dated .md files are saved and read (if empty, the option below applies)",
  tabDailyFolderPlaceholder: "e.g. Daily Notes or Work/Calendar (optional)",
  tabBrowseBtn: "Browse",
  tabPickDailyFolder: "Choose daily notes folder...",
  tabEmptyFolderName: "When folder is empty",
  tabEmptyFolderDesc:
    "If no folder is set, choose whether to save at the vault root or create a new folder named after the tab.",
  tabEmptyFolderCreate: "Create a new folder named after the tab",
  tabEmptyFolderRoot: "Save directly in the vault root",
  tabDateFormatName: "Date file name format",
  tabDateFormatDesc:
    "Moment format, compatible with Obsidian Daily Notes (e.g. YYYY-MM-DD, YYYY/MM/YYYY-MM-DD, YYYY-MM-DD (ddd))",
  tabMonthlyFolderName: "Monthly notes folder (optional)",
  tabMonthlyFolderDesc:
    "Folder for YYYY-MM.md files. If empty, a Monthly subfolder of the daily folder is used.",
  tabMonthlyFolderPlaceholder: "Automatic if empty (<tab folder>/Monthly)",
  tabPickMonthlyFolder: "Choose monthly notes folder...",
  tabYearlyFolderName: "Yearly notes folder (optional)",
  tabYearlyFolderDesc:
    "Folder for YYYY.md files. If empty, a Yearly subfolder of the daily folder is used.",
  tabYearlyFolderPlaceholder: "Automatic if empty (<tab folder>/Yearly)",
  tabPickYearlyFolder: "Choose yearly notes folder...",
  tabImportDailyName: "Import Obsidian Daily Notes settings",
  tabImportDailyDesc: (folder, format) =>
    `Current Daily Notes: folder "${folder || "(root)"}" / format "${format}"`,
  tabImportBtn: "Import",
  tabDailyNotesDefaultName: "Daily Notes",
  noticeDailyImported: "Imported Daily Notes settings.",
  tabImportPeriodicName: "Import Periodic Notes monthly/yearly folders",
  tabImportPeriodicDesc: (m, y) =>
    `Monthly: "${m || "(not set)"}" · Yearly: "${y || "(not set)"}"`,
  noticePeriodicImported: "Imported Periodic Notes monthly/yearly folders.",
  recListHeading: (n) => `Saved recurring events (${n})`,
  recEmpty: "No recurring events yet. Add one above.",
  recScopeAll: "All tabs",
  recScopeSpecific: "Specific tab",
  recTitleName: "Event title",
  recTitlePlaceholder: "e.g. Weekly meeting, Payday, Rent",
  recWeekdaysName: "Repeat on",
  recDayOfMonthName: "Day of month (1–31)",
  recDayOfMonthDesc:
    "In shorter months (e.g. February, April), days past the end show on the last day of the month.",
  recYearlyName: "Month / day",
  recYearlyDesc:
    "For birthdays, anniversaries, yearly renewals, etc. (Feb 29 shows on Feb 28 in non-leap years.)",
  monthPlaceholder: "Month (1–12)",
  dayPlaceholder: "Day (1–31)",
  recBizRuleName: "Business-day rule",
  recBizRuleDesc:
    "Skips weekends, public holidays of your selected country, and custom holidays.",
  recBizEvery: "Every business day (weekdays except holidays)",
  recBizNth: "Nth business day of the month",
  recBizLast: "Last business day of the month",
  recBizNthName: "Which business day (1–23)",
  recFrequencyName: "Repeat",
  freqDaily: "Daily",
  freqWeekly: "Weekly (choose days)",
  freqMonthly: "Monthly (choose date)",
  freqYearly: "Yearly (choose month & day)",
  freqBusinessDay: "By business day",
  recScopeName: "Show in",
  recScopeThisTab: "This tab only",
  recTargetTabName: "Folder tab",
  recDatesName: "Start / end date (optional)",
  recColorName: "Badge color",
  recCancelEdit: "Cancel edit",
  recSaveEdit: "Save changes",
  recAddBtn: "Add recurring event",
  noticeRecTitleRequired: "Please enter an event title.",
  noticeRecWeekdayRequired: "Please choose at least one day of the week.",
  noticeRecUpdated: "Recurring event updated.",
  noticeRecAdded: "Recurring event added.",
  hcCountryName: "Holiday country",
  hcDescKR: "South Korea — using built-in offline holidays and lunar calendar",
  hcDescNone: "Country holidays off (only custom holidays below are shown)",
  hcDescCached: (years) =>
    `Holidays cached locally (${years.length > 0 ? years.join(", ") : "waiting to sync"})`,
  hcLoadAllBtn: "110+ countries",
  hcLoadAllTip: "Load the full list of 110+ countries",
  noticeCountriesLoaded: (n) => `Loaded ${n} countries.`,
  noticeCountriesFailed: "Couldn't load the full country list.",
  hcAddHeading: "Add custom holiday or anniversary",
  hcNameName: "Name",
  hcNamePlaceholder: "e.g. Company anniversary, Mom's birthday",
  hcMonthDayName: "Month / day",
  hcYearName: "Specific year (optional)",
  hcYearDesc: "Leave empty to repeat every year. Enter a year for one-off holidays.",
  hcYearPlaceholder: "e.g. 2026 (empty = every year)",
  hcLunarName: "Lunar date",
  hcIsHolidayName: "Treat as a day off (red day)",
  hcIsHolidayDesc:
    "If off, it's shown as an anniversary and still counts as a business day.",
  noticeNameRequired: "Please enter a name.",
  hcListHeading: (n) => `Saved items (${n})`,
  hcEmpty: "No custom holidays or anniversaries yet.",
  hcItemSummary: (year, isLunar, month, day, isHoliday) =>
    [
      year ? String(year) : "Every year",
      `${isLunar ? "Lunar " : ""}${EN_MONTHS_SHORT[month - 1] ?? month} ${day}`,
      isHoliday ? "Holiday" : "Anniversary",
    ].join(" · "),
};

export function getStrings(
  pref: UiLanguage,
  obsidianLang?: string
): UiStrings {
  return resolveUiLanguage(pref, obsidianLang) === "en"
    ? EN_STRINGS
    : KO_STRINGS;
}

