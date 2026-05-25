import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../config';
import { useTranslation } from 'react-i18next';

interface GoogleFitConnectProps {
  date?: string;
  onSyncComplete?: () => void;
}

const GoogleFitConnect = ({ date, onSyncComplete }: GoogleFitConnectProps) => {
  const { t } = useTranslation();
  const { user, updateFitnessStatus } = useAuth();
  const isConnected = !!user?.healthPermissions?.ifFitnessConnected;
  const [syncing, setSyncing] = useState(false);

  const handleConnect = async () => {
    try {
      const res = await fetch(`${API_URL}/api/auth/google-fit/url`, { credentials: 'include' });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error(err);
      alert(t('fit.error_connect'));
    }
  };

  const handleDisconnect = async () => {
    if (!confirm(t('fit.disconnect_confirm'))) return;

    try {
      const res = await fetch(`${API_URL}/api/auth/google-fit/disconnect`, {
        method: 'POST',
        credentials: 'include'
      });

      if (res.ok) {
        updateFitnessStatus(false);
        alert(t('fit.disconnected_alert'));
      } else {
        alert(t('fit.disconnect_fail'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/google-fit/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: date || new Date().toISOString().split('T')[0] }),
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        onSyncComplete?.();
        alert(t('fit.sync_success'));
      } else {
        alert(data.error || t('fit.sync_fail'));
      }
    } catch (err) {
      console.error(err);
      alert(t('fit.sync_fail'));
    } finally {
      setSyncing(false);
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
            <div className="text-sm font-bold text-gray-800">{t('fit.title')}</div>
            <div className="text-xs text-gray-400">
              {isConnected
                ? t('fit.connected_desc')
                : t('fit.disconnected_desc')
              }
            </div>
          </div>
        </div>

        {isConnected ? (
          <button
            onClick={handleDisconnect}
            className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-100 transition-colors"
          >
            {t('fit.disconnect')}
          </button>
        ) : (
          <button
            onClick={handleConnect}
            className="text-xs font-bold text-green-600 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-xl border border-green-100 transition-colors"
          >
            {t('fit.connect')}
          </button>
        )}
      </div>

      {isConnected && (
        <button
          onClick={handleSync}
          disabled={syncing}
          className="w-full text-xs font-bold text-green-700 bg-green-50 hover:bg-green-100 px-3 py-2 rounded-xl border border-green-200 transition-colors disabled:opacity-50"
        >
          {syncing ? t('fit.syncing') : t('fit.sync_now')}
        </button>
      )}
    </div>
  );
};

export default GoogleFitConnect;
