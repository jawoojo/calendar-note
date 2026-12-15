import { App, FuzzySuggestModal, Modal, Notice, Setting } from "obsidian";
import {
  CELL_COLOR_PRESETS,
  CalendarTab,
  CustomHoliday,
  DateKey,
  RecurringEvent,
  RecurringFrequency,
} from "../types";
import {
  buildNotePath,
  buildPeriodicNotePath,
  getTodayKey,
  normalizeFolderPath,
  toMonthKey,
  toYearKey,
} from "../calendar/dateUtils";
import { describeRecurringEvent } from "../calendar/recurringEvents";
import type CalendarMemoPlugin from "../main";

// [ID 8.1] 폴더 탭 추가/편집, 반복 일정 관리, 커스텀 휴일 관리 모달 UI
// -> 캘린더 상단 바에서 즉시 접근해 폴더 탭 전환, 반복 일정 등록, 커스텀 공휴일 추가를 수행할 수 있도록 구성함.

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

/**
 * 옵시디언 코어 Daily Notes 플러그인 설정(폴더·날짜 포맷)을 읽어오는 헬퍼.
 */
function readCoreDailyNotesConfig(
  app: App
): { folder: string; format: string } | null {
  try {
    const internalPlugins = (
      app as unknown as {
        internalPlugins?: {
          getPluginById?: (id: string) => {
            instance?: {
              options?: { folder?: string; format?: string };
            };
          };
        };
      }
    ).internalPlugins;
    const dailyPlugin = internalPlugins?.getPluginById?.("daily-notes");
    const opts = dailyPlugin?.instance?.options;
    if (!opts) return null;
    return {
      folder: normalizeFolderPath(opts.folder ?? ""),
      format: (opts.format ?? "YYYY-MM-DD").trim() || "YYYY-MM-DD",
    };
  } catch {
    return null;
  }
}

/**
 * [ID 8.2.2] 커뮤니티 Periodic Notes 플러그인의 월간/연간 폴더 설정을 읽어오는 헬퍼.
 * -> 기존 타 달력·Periodic Notes 폴더로 1클릭 동기화/이관할 수 있도록 지원함.
 */
function readPeriodicNotesConfig(
  app: App
): { monthlyFolder: string; yearlyFolder: string } | null {
  try {
    const plugins = (
      app as unknown as {
        plugins?: {
          getPlugin?: (id: string) => {
            settings?: {
              monthly?: { folder?: string };
              yearly?: { folder?: string };
            };
          };
        };
      }
    ).plugins;
    const periodic = plugins?.getPlugin?.("periodic-notes");
    const settings = periodic?.settings;
    if (!settings) return null;
    const monthlyFolder = normalizeFolderPath(settings.monthly?.folder ?? "");
    const yearlyFolder = normalizeFolderPath(settings.yearly?.folder ?? "");
    if (!monthlyFolder && !yearlyFolder) return null;
    return { monthlyFolder, yearlyFolder };
  } catch {
    return null;
  }
}

/**
 * [ID 8.2.2] 볼트 폴더 퍼지 검색 선택 모달
 * -> 일간·월간·연간 저장 폴더를 직접 타이핑하지 않고 클릭 한 번으로 탐색·선택할 수 있게 함.
 */
class VaultFolderSuggestModal extends FuzzySuggestModal<string> {
  private folders: string[];
  private onChoose: (folder: string) => void;
  private rootLabel: string;

  constructor(
    app: App,
    folders: string[],
    placeholder: string,
    rootLabel: string,
    onChoose: (folder: string) => void
  ) {
    super(app);
    this.folders = folders;
    this.rootLabel = rootLabel;
    this.onChoose = onChoose;
    this.setPlaceholder(placeholder);
  }

  getItems(): string[] {
    return this.folders;
  }

  getItemText(item: string): string {
    return item || this.rootLabel;
  }

  onChooseItem(item: string): void {
    this.onChoose(item);
  }
}

// ============================================================================
// [ID 8.2] 폴더 탭 추가 / 편집 모달
// -> 폴더 경로 미입력 시 '볼트 상단에 탭 이름으로 새 폴더 생성' vs '볼트 최상단(루트) 직접 저장'을 선택할 수 있음.
// ============================================================================
function sanitizeFolderName(name: string): string {
  return name.trim().replace(/[\\/:*?"<>|]/g, "-").replace(/^\.+|\.+$/g, "");
}

export class TabConfigModal extends Modal {
  private plugin: CalendarMemoPlugin;
  private existingTab: CalendarTab | null;
  private onSaved: (tab: CalendarTab) => void;
  private onDeleted?: (tabId: string) => void;

  private nameValue: string;
  private folderValue: string;
  private formatValue: string;
  private monthlyFolderValue: string;
  private yearlyFolderValue: string;
  private emptyFolderMode: "create-by-tab-name" | "vault-root";

  constructor(
    plugin: CalendarMemoPlugin,
    existingTab: CalendarTab | null,
    onSaved: (tab: CalendarTab) => void,
    onDeleted?: (tabId: string) => void
  ) {
    super(plugin.app);
    this.plugin = plugin;
    this.existingTab = existingTab;
    this.onSaved = onSaved;
    this.onDeleted = onDeleted;

    this.nameValue = existingTab?.name ?? "";
    this.folderValue = existingTab?.folderPath ?? "";
    this.formatValue = existingTab?.dateFormat ?? "YYYY-MM-DD";
    this.monthlyFolderValue = existingTab?.monthlyFolderPath ?? "";
    this.yearlyFolderValue = existingTab?.yearlyFolderPath ?? "";
    // 기존 탭이 이미 루트("")를 사용 중이면 vault-root 유지, 새 탭은 탭 이름 폴더 생성을 기본 추천
    this.emptyFolderMode =
      existingTab && existingTab.folderPath === ""
        ? "vault-root"
        : "create-by-tab-name";
  }

  private resolveEffectiveFolderPath(): string {
    const manual = normalizeFolderPath(this.folderValue);
    if (manual) return manual;
    if (this.emptyFolderMode === "create-by-tab-name") {
      return sanitizeFolderName(this.nameValue) || this.plugin.t().tabDefaultNewName;
    }
    return "";
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("cm-modal");
    const s = this.plugin.t();

    contentEl.createEl("h2", {
      text: this.existingTab ? s.modalTabEditTitle : s.modalTabAddTitle,
    });

    const previewEl = contentEl.createDiv({ cls: "cm-format-preview" });
    let emptyFolderSettingEl: HTMLElement | null = null;

    const updatePreview = () => {
      const effectiveFolder = this.resolveEffectiveFolderPath();
      const todayKey = getTodayKey();
      const dailySample = buildNotePath(
        effectiveFolder,
        this.formatValue || "YYYY-MM-DD",
        todayKey
      );
      const monthlySample = buildPeriodicNotePath(
        effectiveFolder,
        "monthly",
        toMonthKey(todayKey),
        this.monthlyFolderValue
      );
      const yearlySample = buildPeriodicNotePath(
        effectiveFolder,
        "yearly",
        toYearKey(todayKey),
        this.yearlyFolderValue
      );
      previewEl.setText(s.tabPreview(dailySample, monthlySample, yearlySample));
      if (emptyFolderSettingEl) {
        // 폴더 경로가 비어 있을 때만 미입력 동작 선택지를 활성화 표시
        emptyFolderSettingEl.toggleClass(
          "is-hidden",
          normalizeFolderPath(this.folderValue) !== ""
        );
      }
    };

    new Setting(contentEl)
      .setName(s.tabNameName)
      .setDesc(s.tabNameDesc)
      .addText((text) =>
        text
          .setPlaceholder(s.tabNamePlaceholder)
          .setValue(this.nameValue)
          .onChange((v) => {
            this.nameValue = v;
            updatePreview();
          })
      );

    // 볼트 폴더 자동완성용 datalist 및 퍼지 선택기 목록
    const allVaultFolders = this.plugin.vaultSync.getAllVaultFolders();
    const nonRootFolders = allVaultFolders.filter(Boolean);
    const datalistId = `cm-folders-${Date.now()}`;
    const datalist = contentEl.createEl("datalist", { attr: { id: datalistId } });
    for (const folder of allVaultFolders) {
      datalist.createEl("option", { attr: { value: folder } });
    }

    let folderInputEl: HTMLInputElement | null = null;
    let formatInputEl: HTMLInputElement | null = null;
    let monthlyFolderInputEl: HTMLInputElement | null = null;
    let yearlyFolderInputEl: HTMLInputElement | null = null;

    new Setting(contentEl)
      .setName(s.tabDailyFolderName)
      .setDesc(s.tabDailyFolderDesc)
      .addText((text) => {
        folderInputEl = text.inputEl;
        text.inputEl.setAttribute("list", datalistId);
        text
          .setPlaceholder(s.tabDailyFolderPlaceholder)
          .setValue(this.folderValue)
          .onChange((v) => {
            this.folderValue = v;
            updatePreview();
          });
      })
      .addButton((btn) =>
        btn.setButtonText(s.tabBrowseBtn).onClick(() => {
          new VaultFolderSuggestModal(
            this.app,
            nonRootFolders,
            s.tabPickDailyFolder,
            s.tabVaultRoot,
            (picked) => {
              this.folderValue = picked;
              if (folderInputEl) folderInputEl.value = picked;
              updatePreview();
            }
          ).open();
        })
      );

    // [ID 8.2.1] 폴더 경로 미입력 시 저장 위치 선택 (볼트 최상단 vs 탭 이름으로 새 폴더 생성)
    const emptyFolderSetting = new Setting(contentEl)
      .setName(s.tabEmptyFolderName)
      .setDesc(s.tabEmptyFolderDesc)
      .addDropdown((dd) =>
        dd
          .addOption("create-by-tab-name", s.tabEmptyFolderCreate)
          .addOption("vault-root", s.tabEmptyFolderRoot)
          .setValue(this.emptyFolderMode)
          .onChange((v) => {
            this.emptyFolderMode = v as "create-by-tab-name" | "vault-root";
            updatePreview();
          })
      );
    emptyFolderSettingEl = emptyFolderSetting.settingEl;

    new Setting(contentEl)
      .setName(s.tabDateFormatName)
      .setDesc(s.tabDateFormatDesc)
      .addText((text) => {
        formatInputEl = text.inputEl;
        text
          .setPlaceholder("YYYY-MM-DD")
          .setValue(this.formatValue)
          .onChange((v) => {
            this.formatValue = v;
            updatePreview();
          });
      });

    // [ID 8.2.2] 월간 · 연간 메모 커스텀 폴더 선택 (타 캘린더/Periodic Notes 동기화·이관용)
    new Setting(contentEl)
      .setName(s.tabMonthlyFolderName)
      .setDesc(s.tabMonthlyFolderDesc)
      .addText((text) => {
        monthlyFolderInputEl = text.inputEl;
        text.inputEl.setAttribute("list", datalistId);
        text
          .setPlaceholder(s.tabMonthlyFolderPlaceholder)
          .setValue(this.monthlyFolderValue)
          .onChange((v) => {
            this.monthlyFolderValue = v;
            updatePreview();
          });
      })
      .addButton((btn) =>
        btn.setButtonText(s.tabBrowseBtn).onClick(() => {
          new VaultFolderSuggestModal(
            this.app,
            nonRootFolders,
            s.tabPickMonthlyFolder,
            s.tabVaultRoot,
            (picked) => {
              this.monthlyFolderValue = picked;
              if (monthlyFolderInputEl) monthlyFolderInputEl.value = picked;
              updatePreview();
            }
          ).open();
        })
      );

    new Setting(contentEl)
      .setName(s.tabYearlyFolderName)
      .setDesc(s.tabYearlyFolderDesc)
      .addText((text) => {
        yearlyFolderInputEl = text.inputEl;
        text.inputEl.setAttribute("list", datalistId);
        text
          .setPlaceholder(s.tabYearlyFolderPlaceholder)
          .setValue(this.yearlyFolderValue)
          .onChange((v) => {
            this.yearlyFolderValue = v;
            updatePreview();
          });
      })
      .addButton((btn) =>
        btn.setButtonText(s.tabBrowseBtn).onClick(() => {
          new VaultFolderSuggestModal(
            this.app,
            nonRootFolders,
            s.tabPickYearlyFolder,
            s.tabVaultRoot,
            (picked) => {
              this.yearlyFolderValue = picked;
              if (yearlyFolderInputEl) yearlyFolderInputEl.value = picked;
              updatePreview();
            }
          ).open();
        })
      );

    // 옵시디언 기본 데일리 노트 설정 불러오기 도우미
    const dailyCfg = readCoreDailyNotesConfig(this.app);
    if (dailyCfg) {
      new Setting(contentEl)
        .setName(s.tabImportDailyName)
        .setDesc(s.tabImportDailyDesc(dailyCfg.folder, dailyCfg.format))
        .addButton((btn) =>
          btn.setButtonText(s.tabImportBtn).onClick(() => {
            this.folderValue = dailyCfg.folder;
            this.formatValue = dailyCfg.format;
            if (!dailyCfg.folder) {
              this.emptyFolderMode = "vault-root";
            }
            if (folderInputEl) folderInputEl.value = this.folderValue;
            if (formatInputEl) formatInputEl.value = this.formatValue;
            if (!this.nameValue.trim()) {
              this.nameValue = dailyCfg.folder.split("/").pop() || s.tabDailyNotesDefaultName;
            }
            updatePreview();
            new Notice(s.noticeDailyImported);
          })
        );
    }

    // 커뮤니티 Periodic Notes 플러그인이 설치된 경우 월간·연간 폴더 1클릭 가져오기 제공
    const periodicCfg = readPeriodicNotesConfig(this.app);
    if (periodicCfg) {
      new Setting(contentEl)
        .setName(s.tabImportPeriodicName)
        .setDesc(
          s.tabImportPeriodicDesc(periodicCfg.monthlyFolder, periodicCfg.yearlyFolder)
        )
        .addButton((btn) =>
          btn.setButtonText(s.tabImportBtn).onClick(() => {
            if (periodicCfg.monthlyFolder) {
              this.monthlyFolderValue = periodicCfg.monthlyFolder;
              if (monthlyFolderInputEl) {
                monthlyFolderInputEl.value = this.monthlyFolderValue;
              }
            }
            if (periodicCfg.yearlyFolder) {
              this.yearlyFolderValue = periodicCfg.yearlyFolder;
              if (yearlyFolderInputEl) {
                yearlyFolderInputEl.value = this.yearlyFolderValue;
              }
            }
            updatePreview();
            new Notice(s.noticePeriodicImported);
          })
        );
    }

    updatePreview();

    const footer = contentEl.createDiv({ cls: "cm-modal-footer" });

    if (this.existingTab && this.plugin.settings.tabs.length > 1) {
      const delBtn = footer.createEl("button", {
        text: s.ctxDeleteTab,
        cls: "mod-warning",
      });
      delBtn.addEventListener("click", () => {
        if (this.existingTab && this.onDeleted) {
          this.onDeleted(this.existingTab.id);
        }
        this.close();
      });
    }

    const spacer = footer.createDiv({ cls: "cm-spacer" });
    void spacer;

    const cancelBtn = footer.createEl("button", { text: s.modalCancel });
    cancelBtn.addEventListener("click", () => this.close());

    const saveBtn = footer.createEl("button", {
      text: s.modalSave,
      cls: "mod-cta",
    });
    saveBtn.addEventListener("click", () => {
      void (async () => {
        const manualFolder = normalizeFolderPath(this.folderValue);
        const trimmedName =
          this.nameValue.trim() ||
          manualFolder.split("/").pop() ||
          s.tabFallbackName;

        let normalizedFolder = manualFolder;
        if (!normalizedFolder && this.emptyFolderMode === "create-by-tab-name") {
          normalizedFolder = sanitizeFolderName(trimmedName) || s.tabFallbackName;
          await this.plugin.vaultSync.ensureFolderExists(normalizedFolder);
        }

        const trimmedFormat = this.formatValue.trim() || "YYYY-MM-DD";
        const normalizedMonthly = normalizeFolderPath(this.monthlyFolderValue);
        const normalizedYearly = normalizeFolderPath(this.yearlyFolderValue);

        const tab: CalendarTab = this.existingTab
          ? {
              ...this.existingTab,
              name: trimmedName,
              folderPath: normalizedFolder,
              dateFormat: trimmedFormat,
              monthlyFolderPath: normalizedMonthly || undefined,
              yearlyFolderPath: normalizedYearly || undefined,
            }
          : {
              id: generateId("tab"),
              name: trimmedName,
              folderPath: normalizedFolder,
              dateFormat: trimmedFormat,
              monthlyFolderPath: normalizedMonthly || undefined,
              yearlyFolderPath: normalizedYearly || undefined,
            };

        this.onSaved(tab);
        this.close();
      })();
    });
  }
}

// ============================================================================
// [ID 8.3] 반복 일정 관리 모달 (목록 조회 + 추가/편집/삭제)
// ============================================================================
export class RecurringEventsModal extends Modal {
  private plugin: CalendarMemoPlugin;
  private defaultStartDate: DateKey;
  private activeTabId: string;
  private onUpdated: () => void;
  private editingEvent: RecurringEvent | null = null;

  constructor(
    plugin: CalendarMemoPlugin,
    activeTabId: string,
    defaultStartDate: DateKey,
    onUpdated: () => void,
    initialEditEvent?: RecurringEvent
  ) {
    super(plugin.app);
    this.plugin = plugin;
    this.activeTabId = activeTabId;
    this.defaultStartDate = defaultStartDate;
    this.onUpdated = onUpdated;
    this.editingEvent = initialEditEvent ?? null;
  }

  onOpen(): void {
    this.render();
  }

  private render(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("cm-modal", "cm-recurring-modal");
    const s = this.plugin.t();

    contentEl.createEl("h2", { text: s.modalRecurringTitle });

    // 1) 추가/편집 폼
    this.renderForm(contentEl);

    // 2) 등록된 반복 일정 목록
    contentEl.createEl("h3", {
      text: s.recListHeading(this.plugin.settings.recurringEvents.length),
      cls: "cm-section-heading",
    });

    const listEl = contentEl.createDiv({ cls: "cm-list-box" });
    if (this.plugin.settings.recurringEvents.length === 0) {
      listEl.createDiv({
        cls: "cm-empty-hint",
        text: s.recEmpty,
      });
      return;
    }

    for (const ev of this.plugin.settings.recurringEvents) {
      const row = listEl.createDiv({ cls: "cm-list-row" });
      const info = row.createDiv({ cls: "cm-list-info" });

      const titleLine = info.createDiv({ cls: "cm-list-title" });
      if (ev.color) {
        const dot = titleLine.createSpan({ cls: `cm-color-dot cm-dot-${ev.color}` });
        void dot;
      }
      titleLine.createSpan({ text: ev.title });

      const tabName =
        ev.scope === "all"
          ? s.recScopeAll
          : this.plugin.settings.tabs.find((t) => t.id === ev.tabId)?.name ??
            s.recScopeSpecific;
      const endLabel = ev.endDate ? ` ~ ${ev.endDate}` : "";
      info.createDiv({
        cls: "cm-list-sub",
        text: `${describeRecurringEvent(ev, s)} · ${tabName} · ${ev.startDate}${endLabel}`,
      });

      const actions = row.createDiv({ cls: "cm-list-actions" });
      const editBtn = actions.createEl("button", { text: s.settingEditBtn });
      editBtn.addEventListener("click", () => {
        this.editingEvent = ev;
        this.render();
      });

      const delBtn = actions.createEl("button", {
        text: s.modalDelete,
        cls: "mod-warning",
      });
      delBtn.addEventListener("click", () => {
        void (async () => {
          this.plugin.settings.recurringEvents =
            this.plugin.settings.recurringEvents.filter((item) => item.id !== ev.id);
          if (this.editingEvent?.id === ev.id) {
            this.editingEvent = null;
          }
          await this.plugin.saveSettings();
          this.onUpdated();
          this.render();
        })();
      });
    }
  }

  private renderForm(containerEl: HTMLElement): void {
    const formBox = containerEl.createDiv({ cls: "cm-form-box" });
    const editing = this.editingEvent;
    const s = this.plugin.t();

    let title = editing?.title ?? "";
    let frequency: RecurringFrequency = editing?.frequency ?? "weekly";
    let weekdays = new Set<number>(editing?.weekdays ?? [1]);
    let monthOfYear =
      editing?.monthOfYear ?? Number(this.defaultStartDate.slice(5, 7));
    let dayOfMonth =
      editing?.dayOfMonth ?? Number(this.defaultStartDate.slice(8, 10));
    let businessDayMode: "every" | "nth" | "last" =
      editing?.businessDayNth === -1
        ? "last"
        : (editing?.businessDayNth ?? 0) > 0
          ? "nth"
          : "every";
    let businessDayNth =
      editing?.businessDayNth && editing.businessDayNth > 0
        ? editing.businessDayNth
        : 1;
    let scope: "all" | "tab" = editing?.scope ?? "tab";
    let tabId = editing?.tabId ?? this.activeTabId;
    let startDate = editing?.startDate ?? this.defaultStartDate;
    let endDate = editing?.endDate ?? "";
    let color = editing?.color ?? "blue";

    new Setting(formBox).setName(s.recTitleName).addText((t) =>
      t
        .setPlaceholder(s.recTitlePlaceholder)
        .setValue(title)
        .onChange((v) => {
          title = v;
        })
    );

    const dynamicArea = formBox.createDiv({ cls: "cm-dynamic-fields" });

    const renderDynamicFields = () => {
      dynamicArea.empty();
      if (frequency === "weekly") {
        const setting = new Setting(dynamicArea).setName(s.recWeekdaysName);
        const dayWrap = setting.controlEl.createDiv({ cls: "cm-weekday-picker" });
        const labels = s.weekdaysShortByDow;
        labels.forEach((lbl, idx) => {
          const btn = dayWrap.createEl("button", {
            text: lbl,
            cls: `cm-weekday-btn ${weekdays.has(idx) ? "is-active" : ""}`,
            attr: { type: "button" },
          });
          btn.addEventListener("click", () => {
            if (weekdays.has(idx)) {
              weekdays.delete(idx);
              btn.removeClass("is-active");
            } else {
              weekdays.add(idx);
              btn.addClass("is-active");
            }
          });
        });
      } else if (frequency === "monthly") {
        new Setting(dynamicArea)
          .setName(s.recDayOfMonthName)
          .setDesc(s.recDayOfMonthDesc)
          .addText((t) =>
            t.setValue(String(dayOfMonth)).onChange((v) => {
              const num = Number(v);
              if (num >= 1 && num <= 31) dayOfMonth = num;
            })
          );
      } else if (frequency === "yearly") {
        new Setting(dynamicArea)
          .setName(s.recYearlyName)
          .setDesc(s.recYearlyDesc)
          .addText((t) =>
            t
              .setPlaceholder(s.monthPlaceholder)
              .setValue(String(monthOfYear))
              .onChange((v) => {
                const num = Number(v);
                if (num >= 1 && num <= 12) monthOfYear = num;
              })
          )
          .addText((t) =>
            t
              .setPlaceholder(s.dayPlaceholder)
              .setValue(String(dayOfMonth))
              .onChange((v) => {
                const num = Number(v);
                if (num >= 1 && num <= 31) dayOfMonth = num;
              })
          );
      } else if (frequency === "businessDay") {
        new Setting(dynamicArea)
          .setName(s.recBizRuleName)
          .setDesc(s.recBizRuleDesc)
          .addDropdown((dd) =>
            dd
              .addOption("every", s.recBizEvery)
              .addOption("nth", s.recBizNth)
              .addOption("last", s.recBizLast)
              .setValue(businessDayMode)
              .onChange((v) => {
                businessDayMode = v as "every" | "nth" | "last";
                renderDynamicFields();
              })
          );

        if (businessDayMode === "nth") {
          new Setting(dynamicArea)
            .setName(s.recBizNthName)
            .addText((t) =>
              t.setValue(String(businessDayNth)).onChange((v) => {
                const n = Number(v);
                if (n >= 1 && n <= 23) businessDayNth = n;
              })
            );
        }
      }
    };

    new Setting(formBox).setName(s.recFrequencyName).addDropdown((dd) =>
      dd
        .addOption("daily", s.freqDaily)
        .addOption("weekly", s.freqWeekly)
        .addOption("monthly", s.freqMonthly)
        .addOption("yearly", s.freqYearly)
        .addOption("businessDay", s.freqBusinessDay)
        .setValue(frequency)
        .onChange((v) => {
          frequency = v as RecurringFrequency;
          renderDynamicFields();
        })
    );

    renderDynamicFields();

    const scopeSetting = new Setting(formBox)
      .setName(s.recScopeName)
      .addDropdown((dd) =>
        dd
          .addOption("tab", s.recScopeThisTab)
          .addOption("all", s.recScopeAll)
          .setValue(scope)
          .onChange((v) => {
            scope = v as "all" | "tab";
            tabDropdownWrap.toggleClass("is-hidden", scope !== "tab");
          })
      );
    void scopeSetting;

    const tabDropdownWrap = formBox.createDiv();
    tabDropdownWrap.toggleClass("is-hidden", scope !== "tab");
    new Setting(tabDropdownWrap).setName(s.recTargetTabName).addDropdown((dd) => {
      for (const tab of this.plugin.settings.tabs) {
        dd.addOption(tab.id, tab.name);
      }
      dd.setValue(tabId).onChange((v) => {
        tabId = v;
      });
    });

    new Setting(formBox)
      .setName(s.recDatesName)
      .addText((t) => {
        t.inputEl.type = "date";
        t.setValue(startDate).onChange((v) => {
          if (v) startDate = v;
        });
      })
      .addText((t) => {
        t.inputEl.type = "date";
        t.setValue(endDate).onChange((v) => {
          endDate = v;
        });
      });

    new Setting(formBox).setName(s.recColorName).addDropdown((dd) => {
      for (const preset of CELL_COLOR_PRESETS.filter((p) => p.id !== "")) {
        dd.addOption(preset.id, s.colorLabels[preset.id] ?? preset.label);
      }
      dd.setValue(color).onChange((v) => {
        color = v;
      });
    });

    const btnRow = formBox.createDiv({ cls: "cm-modal-footer" });
    if (editing) {
      const cancelEditBtn = btnRow.createEl("button", { text: s.recCancelEdit });
      cancelEditBtn.addEventListener("click", () => {
        this.editingEvent = null;
        this.render();
      });
    }

    const submitBtn = btnRow.createEl("button", {
      text: editing ? s.recSaveEdit : s.recAddBtn,
      cls: "mod-cta",
    });
    submitBtn.addEventListener("click", () => {
      void (async () => {
        const trimmedTitle = title.trim();
        if (!trimmedTitle) {
          new Notice(s.noticeRecTitleRequired);
          return;
        }
        if (frequency === "weekly" && weekdays.size === 0) {
          new Notice(s.noticeRecWeekdayRequired);
          return;
        }

        const resolvedBusinessNth =
          frequency === "businessDay"
            ? businessDayMode === "every"
              ? 0
              : businessDayMode === "last"
                ? -1
                : businessDayNth
            : undefined;

        const payload: RecurringEvent = {
          id: editing?.id ?? generateId("rec"),
          title: trimmedTitle,
          frequency,
          weekdays: frequency === "weekly" ? Array.from(weekdays).sort() : undefined,
          monthOfYear: frequency === "yearly" ? monthOfYear : undefined,
          dayOfMonth:
            frequency === "monthly" || frequency === "yearly"
              ? dayOfMonth
              : undefined,
          businessDayNth: resolvedBusinessNth,
          startDate: startDate || getTodayKey(),
          endDate: endDate.trim() || undefined,
          scope,
          tabId: scope === "tab" ? tabId : undefined,
          color,
          completedDates: editing?.completedDates ?? [],
          excludedDates: editing?.excludedDates ?? [],
        };

        if (editing) {
          const idx = this.plugin.settings.recurringEvents.findIndex(
            (e) => e.id === editing.id
          );
          if (idx >= 0) {
            this.plugin.settings.recurringEvents[idx] = payload;
          }
          this.editingEvent = null;
        } else {
          this.plugin.settings.recurringEvents.push(payload);
        }

        await this.plugin.saveSettings();
        this.onUpdated();
        new Notice(editing ? s.noticeRecUpdated : s.noticeRecAdded);
        this.render();
      })();
    });
  }
}

// ============================================================================
// [ID 8.4] 사용자 커스텀 휴일 / 기념일 관리 모달
// ============================================================================
export class CustomHolidaysModal extends Modal {
  private plugin: CalendarMemoPlugin;
  private onUpdated: () => void;

  constructor(plugin: CalendarMemoPlugin, onUpdated: () => void) {
    super(plugin.app);
    this.plugin = plugin;
    this.onUpdated = onUpdated;
  }

  onOpen(): void {
    this.render();
  }

  private render(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("cm-modal");
    const s = this.plugin.t();

    contentEl.createEl("h2", { text: s.modalHolidayTitle });

    // [ID 2.5.5] 캘린더 상단 '휴일' 버튼에서도 바로 국가를 전환할 수 있도록 단축 선택기 제공
    const countryBox = contentEl.createDiv({ cls: "cm-form-box" });
    const currentCountry = this.plugin.settings.holidayCountry || "KR";
    const cachedYears = Object.keys(
      this.plugin.settings.cachedCountryHolidays[currentCountry] ?? {}
    ).sort();

    new Setting(countryBox)
      .setName(s.hcCountryName)
      .setDesc(
        currentCountry === "KR"
          ? s.hcDescKR
          : currentCountry === "NONE"
            ? s.hcDescNone
            : s.hcDescCached(cachedYears)
      )
      .addDropdown((dd) => {
        const hasCurrent = this.plugin.availableCountries.some(
          (c) => c.code === currentCountry
        );
        for (const c of this.plugin.availableCountries) {
          dd.addOption(
            c.code,
            c.code === "KR" ? s.countryKR : c.code === "NONE" ? s.countryNone : c.name
          );
        }
        if (!hasCurrent) {
          dd.addOption(currentCountry, currentCountry);
        }
        dd.setValue(currentCountry).onChange(async (v) => {
          await this.plugin.setHolidayCountry(v);
          this.onUpdated();
          this.render();
        });
      })
      .addButton((btn) =>
        btn
          .setButtonText(s.hcLoadAllBtn)
          .setTooltip(s.hcLoadAllTip)
          .onClick(async () => {
            btn.setDisabled(true);
            try {
              const list = await this.plugin.loadAllCountriesFromNager();
              new Notice(s.noticeCountriesLoaded(list.length - 2));
              this.render();
            } catch {
              new Notice(s.noticeCountriesFailed);
              btn.setDisabled(false);
            }
          })
      );

    contentEl.createEl("h3", {
      text: s.hcAddHeading,
      cls: "cm-section-heading",
    });

    const formBox = contentEl.createDiv({ cls: "cm-form-box" });
    let name = "";
    let month = 1;
    let day = 1;
    let yearStr = "";
    let isLunar = false;
    let isHoliday = true;

    new Setting(formBox).setName(s.hcNameName).addText((t) =>
      t.setPlaceholder(s.hcNamePlaceholder).onChange((v) => {
        name = v;
      })
    );

    new Setting(formBox)
      .setName(s.hcMonthDayName)
      .addText((t) =>
        t
          .setPlaceholder(s.monthPlaceholder)
          .setValue("1")
          .onChange((v) => {
            const n = Number(v);
            if (n >= 1 && n <= 12) month = n;
          })
      )
      .addText((t) =>
        t
          .setPlaceholder(s.dayPlaceholder)
          .setValue("1")
          .onChange((v) => {
            const n = Number(v);
            if (n >= 1 && n <= 31) day = n;
          })
      );

    new Setting(formBox)
      .setName(s.hcYearName)
      .setDesc(s.hcYearDesc)
      .addText((t) =>
        t.setPlaceholder(s.hcYearPlaceholder).onChange((v) => {
          yearStr = v.trim();
        })
      );

    new Setting(formBox).setName(s.hcLunarName).addToggle((tg) =>
      tg.setValue(isLunar).onChange((v) => {
        isLunar = v;
      })
    );

    new Setting(formBox)
      .setName(s.hcIsHolidayName)
      .setDesc(s.hcIsHolidayDesc)
      .addToggle((tg) =>
        tg.setValue(isHoliday).onChange((v) => {
          isHoliday = v;
        })
      );

    const footer = formBox.createDiv({ cls: "cm-modal-footer" });
    const addBtn = footer.createEl("button", { text: s.modalAdd, cls: "mod-cta" });
    addBtn.addEventListener("click", () => {
      void (async () => {
        if (!name.trim()) {
          new Notice(s.noticeNameRequired);
          return;
        }
        const parsedYear = yearStr ? Number(yearStr) : undefined;
        const item: CustomHoliday = {
          id: generateId("ch"),
          name: name.trim(),
          month,
          day,
          year: parsedYear && !Number.isNaN(parsedYear) ? parsedYear : undefined,
          isLunar,
          isHoliday,
        };
        this.plugin.settings.customHolidays.push(item);
        this.plugin.koreanCalendar.setCustomHolidays(
          this.plugin.settings.customHolidays
        );
        await this.plugin.saveSettings();
        this.onUpdated();
        this.render();
      })();
    });

    contentEl.createEl("h3", {
      text: s.hcListHeading(this.plugin.settings.customHolidays.length),
      cls: "cm-section-heading",
    });

    const listEl = contentEl.createDiv({ cls: "cm-list-box" });
    if (this.plugin.settings.customHolidays.length === 0) {
      listEl.createDiv({
        cls: "cm-empty-hint",
        text: s.hcEmpty,
      });
      return;
    }

    for (const item of this.plugin.settings.customHolidays) {
      const row = listEl.createDiv({ cls: "cm-list-row" });
      const info = row.createDiv({ cls: "cm-list-info" });
      info.createDiv({ cls: "cm-list-title", text: item.name });
      info.createDiv({
        cls: "cm-list-sub",
        text: s.hcItemSummary(
          item.year,
          item.isLunar,
          item.month,
          item.day,
          item.isHoliday
        ),
      });

      const delBtn = row.createEl("button", {
        text: s.modalDelete,
        cls: "mod-warning",
      });
      delBtn.addEventListener("click", () => {
        void (async () => {
          this.plugin.settings.customHolidays =
            this.plugin.settings.customHolidays.filter((c) => c.id !== item.id);
          this.plugin.koreanCalendar.setCustomHolidays(
            this.plugin.settings.customHolidays
          );
          await this.plugin.saveSettings();
          this.onUpdated();
          this.render();
        })();
      });
    }
  }
}

