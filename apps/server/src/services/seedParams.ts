import { ParamDefinition } from '../models/ParamDefinition';
import { initialParams } from '../config/initialParams';

export const seedParamDefinitions = async () => {
  try {
    // Проверяем, есть ли уже записи в базе
    const count = await ParamDefinition.countDocuments();

    if (count === 0) {
      console.log('Популяция базы данных начальными параметрами Biohacksly... 🦖');

      // Нам нужно преобразовать объекты из initialParams,
      // так как scaleLabels в схеме — это Map
      const formattedParams = initialParams.map(p => ({
        ...p,
        scaleLabels: p.scaleLabels ? new Map(Object.entries(p.scaleLabels)) : undefined
      }));

      await ParamDefinition.insertMany(formattedParams);
      console.log('Параметры успешно загружены в MongoDB!');
    } else {
      console.log('Справочник параметров уже содержит данные. Пропускаю сидирование.');
    }
  } catch (error) {
    console.error('Ошибка при сидировании базы данных:', error);
  }
};