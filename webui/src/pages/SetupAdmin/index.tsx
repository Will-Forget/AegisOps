import { UserRound, LockKeyhole, ShieldCheck, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import PasswordInput from '@/components/common/PasswordInput';
import AuthLayout from '@/components/layout/AuthLayout';

export default function SetupAdminPage() {
  const { t } = useTranslation('auth');
  const { bootstrapAdmin } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (password !== confirmPassword) {
      setError(t('setup.passwordMismatch'));
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await bootstrapAdmin(username, password);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.detail ||
          err?.message ||
          t('setup.failed'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout loginMotion>
      <form onSubmit={onSubmit} className="login-motion-card" aria-labelledby="setup-heading">
        <div className="login-motion-header">
          <h1 id="setup-heading">{t('setup.title')}</h1>
          <p>{t('setup.description')}</p>
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="setup-user">{t('setup.adminUsername')}</label>
          <div className="login-field">
            <UserRound className="login-field-icon" size={16} aria-hidden="true" />
            <input id="setup-user" autoComplete="username" value={username} required
              className="px-3 py-2" onChange={e => setUsername(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="setup-password">{t('setup.adminPassword')}</label>
          <div className="login-field">
            <LockKeyhole className="login-field-icon" size={16} aria-hidden="true" />
            <PasswordInput id="setup-password" autoComplete="new-password" minLength={8} required
              value={password} onChange={e => setPassword(e.target.value)} placeholder={t('setup.passwordHint')} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="setup-confirm">{t('fields.confirmPassword')}</label>
          <div className="login-field">
            <ShieldCheck className="login-field-icon" size={16} aria-hidden="true" />
            <PasswordInput id="setup-confirm" autoComplete="new-password" minLength={8} required
              value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder={t('fields.confirmPassword')} />
          </div>
        </div>
        {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200">{error}</div>}
        <button type="submit" disabled={submitting}>
          {submitting ? <LoaderCircle size={17} className="login-motion-spinner" aria-hidden="true" /> : <ShieldCheck size={17} aria-hidden="true" />}
          {submitting ? t('setup.submitting') : t('setup.submitButton')}
        </button>
      </form>
    </AuthLayout>
  );
}
