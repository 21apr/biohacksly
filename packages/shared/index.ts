export type ValueWithNote<T> = T | {
  v: T;
  n: string | null;
};

export interface DailyLog {
  userId: string;
  date: string;
  categories: {
    sleep?: {
      duration?: ValueWithNote<string>;
      rating?: ValueWithNote<number>;
      // ... остальные поля
    };
    nutrition?: {
      breakfast_content?: ValueWithNote<string>;
      alcohol?: {
        status: boolean;
        log?: string;
      };
    };
    // Добавляем [key: string]: any для гибкости MVP
    [category: string]: any;
  };
}