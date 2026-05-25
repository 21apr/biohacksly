import type { IParamDefinition } from "@biohacksly/shared";

export const initialParams: IParamDefinition[] = [
  // ==========================================
  // --- SLEEP (СОН) ---
  // ==========================================
  { slug: "sleep.fell_asleep", name: "Время засыпания", category: "sleep", type: "parameter", dataType: "time", isActive: true },
  { slug: "sleep.woke_up", name: "Время пробуждения", category: "sleep", type: "parameter", dataType: "time", isActive: true },
  { slug: "sleep.duration", name: "Длительность сна", category: "sleep", type: "parameter", dataType: "string", isActive: true },
  { slug: "sleep.alarm_used", name: "Использование будильника", category: "sleep", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "sleep.wake_ups_count", name: "Количество пробуждений ночью", category: "sleep", type: "parameter", dataType: "number", isActive: true },
  { slug: "sleep.audiobook_before_sleep", name: "Аудиокнига перед сном (глав/минут)", category: "sleep", type: "parameter", dataType: "number", isActive: true },
  { slug: "sleep.night_urination", name: "Ночные походы в туалет", category: "sleep", type: "parameter", dataType: "number", isActive: true },
  { slug: "sleep.nightmares", name: "Кошмары", category: "sleep", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "sleep.night_sweats", name: "Ночная потливость", category: "sleep", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "sleep.rating", name: "Оценка качества сна", category: "sleep", type: "parameter", dataType: "scale", scaleLabels: { "1": "Ужасно", "7": "Нормально", "10": "Идеально" }, isActive: true },

  // ==========================================
  // --- ACTIVITY (АКТИВНОСТЬ) ---
  // ==========================================
  { slug: "activity.morning_exercises", name: "Утренняя зарядка", category: "activity", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "activity.morning_water_glass", name: "Стакан воды утром", category: "activity", type: "parameter", dataType: "boolean", isActive: true },

  // Группа и подпараметры для тренировки
  { slug: "activity.gym_session", name: "Тренировка в зале (Статус)", category: "activity", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "activity.gym_session.workout_intensity", name: "Интенсивность тренировки", category: "activity", type: "parameter", dataType: "scale", isActive: true },
  { slug: "activity.gym_session.sauna_min", name: "Время в сауне (мин)", category: "activity", type: "parameter", dataType: "number", isActive: true },

  { slug: "activity.steps", name: "Количество шагов за день", category: "activity", type: "parameter", dataType: "number", isActive: true },
  { slug: "activity.activeMinutes", name: "Минуты активности (Google Fit)", category: "activity", type: "parameter", dataType: "number", isActive: true },
  { slug: "activity.avgHeartRate", name: "Средний пульс (Google Fit)", category: "activity", type: "parameter", dataType: "number", isActive: true },
  { slug: "activity.sessions", name: "Тренировки (Google Fit)", category: "activity", type: "parameter", dataType: "number", isActive: true },
  { slug: "activity.nature_walk", name: "Прогулка на природе", category: "activity", type: "parameter", dataType: "boolean", isActive: true },

  // ==========================================
  // --- NUTRITION (ПИТАНИЕ) ---
  // ==========================================
  { slug: "nutrition.hunger_before_breakfast", name: "Чувство голода до завтрака", category: "nutrition", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "nutrition.breakfast_content", name: "Что было на завтрак", category: "nutrition", type: "parameter", dataType: "string", isActive: true },
  { slug: "nutrition.hunger_before_lunch", name: "Чувство голода до обеда", category: "nutrition", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "nutrition.lunch_content", name: "Что было на обед", category: "nutrition", type: "parameter", dataType: "string", isActive: true },
  { slug: "nutrition.hunger_pre_snack", name: "Чувство голода до перекуса", category: "nutrition", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "nutrition.snack_content", name: "Что было на перекус", category: "nutrition", type: "parameter", dataType: "string", isActive: true },
  { slug: "nutrition.hunger_before_dinner", name: "Чувство голода до ужина", category: "nutrition", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "nutrition.dinner_content", name: "Что было на ужин", category: "nutrition", type: "parameter", dataType: "string", isActive: true },
  { slug: "nutrition.nighttime_hunger", name: "Ночной голод", category: "nutrition", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "nutrition.water_intake_ml", name: "Потребление жидкости", category: "nutrition", type: "parameter", dataType: "string", isActive: true },
  { slug: "nutrition.probiotics", name: "Прием пробиотиков", category: "nutrition", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "nutrition.magnesium", name: "Прием магния", category: "nutrition", type: "parameter", dataType: "boolean", isActive: true },

  // Алкоголь
  { slug: "nutrition.alcohol", name: "Употребление алкоголя", category: "nutrition", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "nutrition.alcohol.alcohol_log", name: "Что и сколько пила", category: "nutrition", type: "parameter", dataType: "string", isActive: true },

  // ==========================================
  // --- SKIN CARE (УХОД И СОСТОЯНИЕ КОЖИ) ---
  // ==========================================
  { slug: "skin_care.morning_cleanse", name: "Утреннее очищение кожи", category: "skin_care", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "skin_care.sunscreen_moisturizer", name: "Солнцезащитный / Увлажняющий крем", category: "skin_care", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "skin_care.evening_step_1", name: "Вечерний уход: Шаг 1", category: "skin_care", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "skin_care.evening_step_2", name: "Вечерний уход: Шаг 2", category: "skin_care", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "skin_care.hydrating_serum", name: "Увлажняющая сыворотка", category: "skin_care", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "skin_care.recovery_cream", name: "Восстанавливающий крем", category: "skin_care", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "skin_care.clindamycin_applied", name: "Нанесение Клиндамицина", category: "skin_care", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "skin_care.sebosal_applied", name: "Нанесение Себозала", category: "skin_care", type: "parameter", dataType: "boolean", isActive: true },

  // Состояние кожи и подкатегория акне
  { slug: "skin_care.condition.oiliness_6h", name: "Жирность кожи через 6 часов", category: "skin_care", type: "parameter", dataType: "scale", isActive: true },

  { slug: "skin_care.condition.acne", name: "Высыпания (Acne)", category: "skin_care", type: "group", isActive: true },
  { slug: "skin_care.condition.acne.milia.value", name: "Милиумы (Количество)", category: "skin_care", type: "parameter", dataType: "number", isActive: true },
  { slug: "skin_care.condition.acne.milia.milia_location", name: "Милиумы (Локализация)", category: "skin_care", type: "parameter", dataType: "string", isActive: true },
  { slug: "skin_care.condition.acne.closed_comedones.value", name: "Закрытые комедоны (Количество)", category: "skin_care", type: "parameter", dataType: "number", isActive: true },
  { slug: "skin_care.condition.acne.closed_comedones.closed_comedones_location", name: "Закрытые комедоны (Локализация)", category: "skin_care", type: "parameter", dataType: "string", isActive: true },
  { slug: "skin_care.condition.acne.papules.value", name: "Папулы (Количество)", category: "skin_care", type: "parameter", dataType: "number", isActive: true },
  { slug: "skin_care.condition.acne.papules.papules_location", name: "Папулы (Локализация)", category: "skin_care", type: "parameter", dataType: "string", isActive: true },
  { slug: "skin_care.condition.acne.cysts.value", name: "Кисты (Количество)", category: "skin_care", type: "parameter", dataType: "number", isActive: true },
  { slug: "skin_care.condition.acne.cysts.cysts_location", name: "Кисты (Локализация)", category: "skin_care", type: "parameter", dataType: "string", isActive: true },

  { slug: "skin_care.condition.blackheads", name: "Черные точки (Локализация)", category: "skin_care", type: "parameter", dataType: "string", isActive: true },
  { slug: "skin_care.condition.desquamation", name: "Шелушение (Локализация)", category: "skin_care", type: "parameter", dataType: "string", isActive: true },

  // ==========================================
  // --- PHYSIO (ФИЗИОЛОГИЯ) ---
  // ==========================================
  { slug: "physio.menses_day.value", name: "День менструального цикла", category: "physio", type: "parameter", dataType: "number", isActive: true },

  { slug: "physio.bowel_movement.value", name: "Стул (Наличие)", category: "physio", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "physio.bowel_movement.bowel_movements_per_day", name: "Количество дефекаций в день", category: "physio", type: "parameter", dataType: "number", isActive: true },
  { slug: "physio.bowel_movement.anal_fissure", name: "Трещина / Дискомфорт", category: "physio", type: "parameter", dataType: "boolean", isActive: true },

  { slug: "physio.pain_level", name: "Локализация и уровень боли", category: "physio", type: "parameter", dataType: "string", isActive: true },

  { slug: "physio.sex.value", name: "Секс", category: "physio", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "physio.sex.orgasm", name: "Оргазм", category: "physio", type: "parameter", dataType: "boolean", isActive: true },
  { slug: "physio.masturbation", name: "Мастурбация", category: "physio", type: "parameter", dataType: "boolean", isActive: true },

  // ==========================================
  // --- ENERGY (ДИНАМИКА ЭНЕРГИИ) ---
  // ==========================================
  { slug: "energy.energy_7am", name: "Энергия в 7:00", category: "energy", type: "parameter", dataType: "scale", isActive: true },
  { slug: "energy.energy_before_breakfast", name: "Энергия перед завтраком", category: "energy", type: "parameter", dataType: "scale", isActive: true },
  { slug: "energy.energy_before_lunch", name: "Энергия перед обедом", category: "energy", type: "parameter", dataType: "scale", isActive: true },
  { slug: "energy.energy_after_lunch", name: "Энергия после обеда", category: "energy", type: "parameter", dataType: "scale", isActive: true },
  { slug: "energy.energy_end_of_workday", name: "Энергия в конце раб. дня", category: "energy", type: "parameter", dataType: "scale", isActive: true },
  { slug: "energy.energy_after_work", name: "Энергия после работы", category: "energy", type: "parameter", dataType: "scale", isActive: true },
  { slug: "energy.energy_evening", name: "Энергия вечером", category: "energy", type: "parameter", dataType: "scale", isActive: true },

  // ==========================================
  // --- EFFICIENCY & PROJECTS (ПРОДУКТИВНОСТЬ) ---
  // ==========================================
  { slug: "efficiency.work_projects", name: "Продуктивность: Рабочие проекты (FreeDi)", category: "efficiency", type: "parameter", dataType: "scale", isActive: true },
  { slug: "efficiency.internship_code", name: "Продуктивность: Написание кода / Стажировка", category: "efficiency", type: "parameter", dataType: "scale", isActive: true },
  { slug: "efficiency.personal_projects.other_personal_projects", name: "Другие личные проекты", category: "efficiency", type: "parameter", dataType: "scale", isActive: true },

  { slug: "efficiency.personal_projects.BioHacksly", name: "Проект BioHacksly", category: "efficiency", type: "group", isActive: true },
  { slug: "efficiency.personal_projects.BioHacksly.dev_role", name: "Роль Разработчика (Dev)", category: "efficiency", type: "parameter", dataType: "scale", isActive: true },
  { slug: "efficiency.personal_projects.BioHacksly.design_role", name: "Роль Дизайнера (Design)", category: "efficiency", type: "parameter", dataType: "scale", isActive: true },
  { slug: "efficiency.personal_projects.BioHacksly.research_role", name: "Роль Исследователя (Research)", category: "efficiency", type: "parameter", dataType: "scale", isActive: true },
  { slug: "efficiency.personal_projects.BioHacksly.architect_role", name: "Роль Архитектора (Architect)", category: "efficiency", type: "parameter", dataType: "scale", isActive: true },

  // ==========================================
  // --- SUMMARY (ИТОГИ ДНЯ) ---
  // ==========================================
  { slug: "summary.satisfaction_rating", name: "Удовлетворенность днем", category: "summary", type: "parameter", dataType: "scale", isActive: true },
  { slug: "summary.frogs_total", name: "Запланированные «Лягушки»", category: "summary", type: "parameter", dataType: "string", isActive: true },
  { slug: "summary.frogs_completed", name: "Выполненные «Лягушки»", category: "summary", type: "parameter", dataType: "string", isActive: true },
  { slug: "summary.fairies", name: "«Феи» (Приятные неожиданности дня)", category: "summary", type: "parameter", dataType: "string", isActive: true },
  { slug: "summary.stress_level", name: "Уровень стресса", category: "summary", type: "parameter", dataType: "scale", isActive: true },
  { slug: "summary.irritability", name: "Повышенная раздражительность", category: "summary", type: "parameter", dataType: "boolean", isActive: true }
];