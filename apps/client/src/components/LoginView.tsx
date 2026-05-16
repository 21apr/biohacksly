import { GoogleLogin, useGoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";

const API_URL = import.meta.env.VITE_API_URL;

function LoginView() {
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const login = useGoogleLogin({
    // Изменяем flow на 'auth-code', чтобы сервер мог получить Refresh Token
    flow: 'auth-code',
    // Добавляем необходимые Scopes для Google Fit
    scope: 'openid profile email https://www.googleapis.com/auth/fitness.activity.read https://www.googleapis.com/auth/fitness.sleep.read https://www.googleapis.com/auth/fitness.heart_rate.read',
    overrideScope: true,
    onSuccess: async (codeResponse) => {
      try {
        // Теперь мы отправляем на сервер не 'token', а 'code' (authorization code)
        const response = await fetch(`${API_URL}/api/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: codeResponse.code }),
          credentials: 'include'
        });

        const data = await response.json();
        if (data.user) {
          updateUser(data.user);
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('Ошибка авторизации:', error);
      }
    },
    onError: (error) => console.log('Login Failed:', error)
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-between p-6 font-sans">
      {/* Header */}
      <header className="max-w-md flex justify-between items-center py-4">
        <h1 className="font-bold text-slate-800">BioHacksly</h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-md">
        <div className="relative mb-8">
          <div className="w-64 h-64 bg-white rounded-3xl shadow-xl overflow-hidden flex items-center justify-center border-4 border-white">
            <img
              src="/icons/web-app-manifest-512x512.png"
              alt={t('login.alt_text')}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="absolute -bottom-4 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium shadow-lg">
            {t('login.haxly_greeting')}
          </div>
        </div>

        <div className="text-center space-y-4">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('login.hero_title')}
          </h2>
          <p className="text-slate-500 text-lg">
            {t('login.hero_description')}
          </p>
        </div>
      </main>

      {/* Footer / Auth Button */}
      <footer className="w-full max-w-md pb-8">
        <button
          onClick={() => login()}
          className="bg-blue-500 text-white p-2 rounded"
        >
          Войти с Google Fit
        </button>
        {/* <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              const response = await fetch(`${API_URL}/api/auth/google`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: credentialResponse.credential }),
                credentials: 'include'
              });

              const data = await response.json();

              if (data) {
                updateUser(data.user);
                navigate('/dashboard');
              }
            } catch (error) {
              console.error('Ошибка при обмене токенами:', error);
            }
          }}
          onError={() => {
            console.log('Login Failed');
          }}
          useOneTap
        /> */}
        <p className="text-center text-xs text-slate-400 mt-6 uppercase tracking-widest">
          Version 0.1.0 Beta
        </p>
      </footer>
    </div>
  );
}

export default LoginView;