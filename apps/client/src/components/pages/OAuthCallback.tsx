import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../../config';

const urlParams = new URLSearchParams(window.location.search);
const initialCode = urlParams.get('code');

export const OAuthCallback = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    initialCode ? 'loading' : 'error'
  );
  const [errorMsg, setErrorMsg] = useState(
    initialCode ? '' : 'Google authorization code not found in URL'
  );
  const hasSent = useRef(false);

  useEffect(() => {
    if (!initialCode) return;

    if (!hasSent.current) {
      hasSent.current = true;
      fetch(`${API_URL}/api/auth/callback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: initialCode }),
        credentials: 'include',
      })
        .then((res) => {
          if (!res.ok) throw new Error(t('fit.callback_linking'));
          return res.json();
        })
        .then((data) => {
          if (data.success) {
            setStatus('success');

            fetch(`${API_URL}/api/auth/google-fit/sync`, {
              method: 'POST',
              credentials: 'include',
            }).catch(() => {});

            setTimeout(() => {
              navigate('/');
            }, 2000);
          } else {
            throw new Error(data.error || 'Unknown backend error');
          }
        })
        .catch((err) => {
          console.error('Fit sync error:', err);
          setStatus('error');
          setErrorMsg(err.message || 'Failed to link accounts');
        });
    }
  }, [navigate, t]);

  return (
    <div className="max-w-md mx-auto p-6 flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center">
      <div className="bg-white p-8 rounded-3xl shadow-md w-full flex flex-col items-center gap-4">
        {status === 'loading' && (
          <>
            <div className="animate-spin text-4xl">🦖</div>
            <h2 className="text-xl font-bold text-gray-700">{t('fit.callback_linking')}</h2>
            <p className="text-sm text-gray-400">{t('fit.callback_exchanging')}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="text-4xl text-green-500">✅</div>
            <h2 className="text-xl font-bold text-green-800">{t('fit.callback_success')}</h2>
            <p className="text-sm text-gray-500">{t('fit.callback_auto_sync')}</p>
            <p className="text-xs text-gray-400 mt-2">{t('fit.callback_returning')}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="text-4xl text-red-500">❌</div>
            <h2 className="text-xl font-bold text-red-800">{t('fit.callback_error')}</h2>
            <p className="text-sm text-red-500 bg-red-50 p-3 rounded-xl mt-2 w-full border border-red-100">
              {errorMsg}
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 bg-gray-800 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-gray-700 active:scale-95 transition-all"
            >
              {t('fit.callback_return_btn')}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
