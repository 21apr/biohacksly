import { ParamDefinition } from '../models/ParamDefinition';
import { initialParams } from '../config/initialParams';
import type { IParamDefinition } from "@biohacksly/shared";

export const seedParamDefinitions = async (force = false) => {
  try {
    const existingSlugs = new Set(
      (await ParamDefinition.find({}, { slug: 1 }).lean()).map((p: any) => p.slug)
    );

    const missing = initialParams.filter((p) => !existingSlugs.has(p.slug));

    if (existingSlugs.size === 0) {
      console.log('🌱 Начальное сидирование справочника Biohacksly... 🦖');
    } else if (force) {
      console.log('🚀 Принудительное обновление справочника Biohacksly... 🦖');
    } else if (missing.length === 0) {
      console.log('📖 Справочник параметров актуален. Пропускаю сидирование.');
      return;
    } else {
      console.log(`➕ Добавляю ${missing.length} новых параметров...`);
    }

    const toSeed = force ? initialParams : missing;

    for (const param of toSeed as IParamDefinition[]) {
      const formattedScaleLabels = param.scaleLabels
        ? new Map(Object.entries(param.scaleLabels))
        : undefined;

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
