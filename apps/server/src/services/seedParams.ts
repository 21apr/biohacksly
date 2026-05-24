import { ParamDefinition } from '../models/ParamDefinition';
import { initialParams } from '../config/initialParams';
import type { IParamDefinition } from "@biohacksly/shared";

export const seedParamDefinitions = async (force = false) => {
  try {
    const count = await ParamDefinition.countDocuments();

    // Если force === false и данные есть — ничего не делаем (старое поведение при старте сервера)
    if (count > 0 && !force) {
      console.log('📖 Справочник параметров уже содержит данные. Пропускаю сидирование.');
      return;
    }

    console.log(force
      ? '🚀 Принудительное обновление справочника Biohacksly... 🦖'
      : '🌱 Начальное сидирование справочника Biohacksly... 🦖'
    );

    // Перебираем каждый параметр из файла конфигурации
    for (const param of initialParams as IParamDefinition[]) {
      const formattedScaleLabels = param.scaleLabels
        ? new Map(Object.entries(param.scaleLabels))
        : undefined;

      // findOneAndUpdate с флагом upsert: true делает магию:
      // если slug найден — обновляет поля, если нет — создает новую запись
      await ParamDefinition.findOneAndUpdate(
        { slug: param.slug },
        {
          $set: {
            name: param.name,
            category: param.category,
            type: param.type,
            dataType: param.dataType,
            aiContext: param.aiContext,
            scaleLabels: formattedScaleLabels,
            isActive: param.isActive ?? true
          }
        },
        { upsert: true, new: true }
      );
    }

    console.log('✅ Справочник параметров успешно синхронизирован с MongoDB!');
  } catch (error) {
    console.error('❌ Ошибка при сидировании базы данных:', error);
  }
};