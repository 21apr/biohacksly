import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const GoogleFitConnect = () => {
  // Забираем юзера и функцию обновления статуса из нашего нового контекста
  const { user, updateFitnessStatus } = useAuth();

  // Безопасно проверяем флаг подключения
  const isConnected = !!user?.healthPermissions?.ifFitnessConnected;
	console.log(isConnected);

  const handleConnect = async () => {
    try {
      const res = await fetch(`${API_URL}/api/auth/google-fit/url`, { credentials: 'include' });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error(err);
      alert("Ошибка связи с сервером Хаксли 🦖");
    }
  };

  const handleDisconnect = async () => {
    if (!confirm("Отключить синхронизацию с Google Fit? Хаксли перестанет автоматически собирать данные.")) return;

    try {
      const res = await fetch(`${API_URL}/api/auth/google-fit/disconnect`, {
        method: 'POST',
        credentials: 'include'
      });

      if (res.ok) {
        updateFitnessStatus(false); // Меняем стейт глобально, кнопка сразу переключится в "Подключить"
        alert("Синхронизация отключена");
      } else {
        alert("Не удалось отключить синхронизацию на сервере");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <div className={`w-full flex items-center justify-between p-4 bg-white border rounded-2xl shadow-sm transition-all ${
        isConnected ? 'border-green-200 bg-green-50/10' : 'border-gray-200'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center p-2.5 ${
            isConnected ? 'bg-green-50' : 'bg-gray-100'
          }`}>
            <svg viewBox="0 0 24 24" className="w-full h-full">
              <path
                fill={isConnected ? "#22c55e" : "#EA4335"}
                d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.113C18.315 2.072 15.547 1 12.24 1c-6.075 0-11 4.925-11 11s4.925 11 11 11c6.34 0 10.55-4.43 10.55-10.74 0-.724-.075-1.275-.165-1.975H12.24z"
              />
            </svg>
          </div>

          <div className="text-left">
            <div className="text-sm font-bold text-gray-800">Синхронизация с устройствами</div>
            <div className="text-xs text-gray-400">
              {isConnected
                ? "Шаги, Сон, Пульс импортируются автоматически"
                : "Подключите Google Fit логгер"
              }
            </div>
          </div>
        </div>

        {isConnected ? (
          <button
            onClick={handleDisconnect}
            className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-100 transition-colors"
          >
            Отключить
          </button>
        ) : (
          <button
            onClick={handleConnect}
            className="text-xs font-bold text-green-600 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-xl border border-green-100 transition-colors"
          >
            Подключить
          </button>
        )}
      </div>
    </div>
  );
};

export default GoogleFitConnect;