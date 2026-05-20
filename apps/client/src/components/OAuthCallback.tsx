import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

export const OAuthCallback = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const hasSent = useRef(false);

  useEffect(() => {
    // 1. Вытаскиваем code из URL строки браузера
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (!code) {
      setStatus('error');
      setErrorMsg('Код авторизации Google не найден в URL');
      return;
    }

    // 2. Отправляем этот код на наш бэкенд
	if (code && !hasSent.current) {
    hasSent.current = true;
    fetch(`${API_URL}/api/auth/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code }),
      credentials: 'include',
    })
      .then((res) => {
        if (!res.ok) throw new Error('Бэкенд отклонил код авторизации');
        return res.json();
      })
      .then((data) => {
        if (data.success) {
          setStatus('success');
          // Через 2 секунды возвращаем пользователя на главный дашборд
          setTimeout(() => {
            navigate('/'); // Твой главный роут дашборда
          }, 2000);
        } else {
          throw new Error(data.error || 'Неизвестная ошибка бэкенда');
        }
      })
      .catch((err) => {
        console.error('Ошибка синхронизации Fit:', err);
        setStatus('error');
        setErrorMsg(err.message || 'Не удалось связать аккаунты');
      });
	}
  }, [navigate]);

  return (
    <div className="max-w-md mx-auto p-6 flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center">
      <div className="bg-white p-8 rounded-3xl shadow-md w-full flex flex-col items-center gap-4">
        {status === 'loading' && (
          <>
            <div className="animate-spin text-4xl">🦖</div>
            <h2 className="text-xl font-bold text-gray-700">Связываем Хаксли с Google Fit...</h2>
            <p className="text-sm text-gray-400">Забираем ключи доступа и настраиваем датчики</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="text-4xl text-green-500">✅</div>
            <h2 className="text-xl font-bold text-green-800">Успешно подключено!</h2>
            <p className="text-sm text-gray-500">Теперь данные будут подтягиваться автоматически.</p>
            <p className="text-xs text-gray-400 mt-2">Возвращаем на дашборд...</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="text-4xl text-red-500">❌</div>
            <h2 className="text-xl font-bold text-red-800">Ой, что-то пошло не так</h2>
            <p className="text-sm text-red-500 bg-red-50 p-3 rounded-xl mt-2 w-full border border-red-100">
              {errorMsg}
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 bg-gray-800 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-gray-700 active:scale-95 transition-all"
            >
              Вернуться на дашборд
            </button>
          </>
        )}
      </div>
    </div>
  );
};