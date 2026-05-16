export interface IParamInitial {
  slug: string;
  name: string;
  category: string;
  type: 'group' | 'parameter';
  dataType?: 'number' | 'boolean' | 'string' | 'scale' | 'time';
  aiContext?: string;
  scaleLabels?: Record<string, string>;
  isActive: boolean;
}

export const initialParams: IParamInitial[] = [
  // --- SLEEP ---
  {
    slug: "sleep.fell_asleep",
    name: "Время засыпания",
    category: "sleep",
    type: "parameter",
    dataType: "time",
    isActive: true
  },
  {
    slug: "sleep.woke_up",
    name: "Время пробуждения",
    category: "sleep",
    type: "parameter",
    dataType: "time",
    isActive: true
  },
  {
    slug: "sleep.duration",
    name: "Длительность сна",
    category: "sleep",
    type: "parameter",
    dataType: "string", // так как в JSON формат "09:35"
    isActive: true
  },
  {
    slug: "sleep.alarm_used",
    name: "Использование будильника",
    category: "sleep",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },
  {
    slug: "sleep.wake_ups_count",
    name: "Количество пробуждений ночью",
    category: "sleep",
    type: "parameter",
    dataType: "number",
    isActive: true
  },
  {
    slug: "sleep.audiobook_before_sleep",
    name: "Аудиокнига перед сном (глав/минут)",
    category: "sleep",
    type: "parameter",
    dataType: "number",
    isActive: true
  },
  {
    slug: "sleep.night_urination",
    name: "Ночные походы в туалет",
    category: "sleep",
    type: "parameter",
    dataType: "number",
    isActive: true
  },
  {
    slug: "sleep.nightmares",
    name: "Кошмары",
    category: "sleep",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },
  {
    slug: "sleep.night_sweats",
    name: "Ночная потливость",
    category: "sleep",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },
  {
    slug: "sleep.rating",
    name: "Оценка качества сна",
    category: "sleep",
    type: "parameter",
    dataType: "scale",
    scaleLabels: { "1": "Ужасно", "7": "Нормально", "10": "Идеально" },
    isActive: true
  },

  // --- ACTIVITY ---
  {
    slug: "activity.morning_exercises",
    name: "Утренняя зарядка",
    category: "activity",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },
  {
    slug: "activity.morning_water_glass",
    name: "Стакан воды утром",
    category: "activity",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },
  {
    slug: "activity.gym_session",
    name: "Тренировка в зале",
    category: "activity",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },
  {
    slug: "activity.factory_laps",
    name: "Круги по фабрике",
    category: "activity",
    type: "parameter",
    dataType: "number",
    isActive: true
  },
  {
    slug: "activity.nature_walk",
    name: "Прогулка на природе",
    category: "activity",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },

  // --- NUTRITION ---
  {
    slug: "nutrition.breakfast_content",
    name: "Что было на завтрак",
    category: "nutrition",
    type: "parameter",
    dataType: "string",
    isActive: true
  },
  {
    slug: "nutrition.lunch_content",
    name: "Что было на обед",
    category: "nutrition",
    type: "parameter",
    dataType: "string",
    isActive: true
  },
  {
    slug: "nutrition.dinner_content",
    name: "Что было на ужин",
    category: "nutrition",
    type: "parameter",
    dataType: "string",
    isActive: true
  },
  {
    slug: "nutrition.water_intake_ml",
    name: "Потребление жидкости",
    category: "nutrition",
    type: "parameter",
    dataType: "string",
    isActive: true
  },
  {
    slug: "nutrition.magnesium",
    name: "Прием магния",
    category: "nutrition",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },
  {
    slug: "nutrition.probiotics",
    name: "Прием пробиотиков",
    category: "nutrition",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },

  // --- SKIN CARE ---
  {
    slug: "skin_care.morning_cleanse",
    name: "Утреннее очищение кожи",
    category: "skin_care",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },
  {
    slug: "skin_care.condition.oiliness_6h",
    name: "Жирность кожи через 6 часов",
    category: "skin_care",
    type: "parameter",
    dataType: "scale",
    isActive: true
  },

  // --- PHYSIO ---
  {
    slug: "physio.menses_day.value",
    name: "День менструального цикла",
    category: "physio",
    type: "parameter",
    dataType: "number",
    isActive: true
  },
  {
    slug: "physio.bowel_movement.value",
    name: "Стул (наличие)",
    category: "physio",
    type: "parameter",
    dataType: "boolean",
    isActive: true
  },

  // --- EFFICIENCY & PROJECTS ---
  {
    slug: "efficiency.personal_projects.BioHacksly.architect_role",
    name: "Роль архитектора в BioHacksly",
    category: "efficiency",
    type: "parameter",
    dataType: "scale",
    aiContext: "Оценка вовлеченности Ольги в проектирование архитектуры приложения Хаксли",
    isActive: true
  },
  {
    slug: "efficiency.personal_projects.other_personal_projects",
    name: "Другие личные проекты (например, робот-пылесос)",
    category: "efficiency",
    type: "parameter",
    dataType: "string", // так как там объект с value и note, мы обработаем его отдельно
    isActive: true
  },

  // --- SUMMARY ---
  {
    slug: "summary.satisfaction_rating",
    name: "Удовлетворенность днем",
    category: "summary",
    type: "parameter",
    dataType: "scale",
    isActive: true
  },
  {
    slug: "summary.stress_level",
    name: "Уровень стресса",
    category: "summary",
    type: "parameter",
    dataType: "scale",
    isActive: true
  }
];