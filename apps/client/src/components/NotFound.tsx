import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{t('notFound.title')}</h1>
      <p>{t('notFound.description')}</p>
      <Link to="/" style={{ color: 'blue', textDecoration: 'underline' }}>
        {t('notFound.cta')}
      </Link>
    </div>
  );
}

export default NotFound;
