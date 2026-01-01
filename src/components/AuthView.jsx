import { useState } from 'react';
import { useForm } from 'react-hook-form';
import classNames from 'classnames';

const modes = {
  login: {
    title: 'Unlock your vault',
    subtitle: "Enter your master password to access stored credentials.",
    cta: 'Sign in',
  },
  register: {
    title: 'Create a secure vault',
    subtitle: 'We encrypt every password client-side before storing it.',
    cta: 'Create account',
  },
};

const AuthView = ({ loading, error, onLogin, onRegister }) => {
  const [mode, setMode] = useState('login');
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: { email: '', masterPassword: '', confirmPassword: '' },
  });

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    reset({ email: '', masterPassword: '', confirmPassword: '' });
  };

  const onSubmit = async (values) => {
    if (mode === 'register') {
      await onRegister({ email: values.email, masterPassword: values.masterPassword });
    } else {
      await onLogin({ email: values.email, masterPassword: values.masterPassword });
    }
  };

  const copyDeck = modes[mode];

  return (
    <div className="auth-shell">
      <div className="panel">
        <div className="panel__header">
          <p className="eyebrow">TurboVault</p>
          <h1>{copyDeck.title}</h1>
          <p className="muted">{copyDeck.subtitle}</p>
        </div>

        <div className="mode-switch">
          {Object.keys(modes).map((key) => (
            <button
              key={key}
              type="button"
              className={classNames('mode-switch__btn', { active: mode === key })}
              onClick={() => handleModeChange(key)}
            >
              {key === 'login' ? 'Sign in' : 'Create account'}
            </button>
          ))}
        </div>

        <form className="stack" onSubmit={handleSubmit(onSubmit)}>
          <label>
            <span>Email</span>
            <input
              type="email"
              placeholder="you@company.com"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && <small>{errors.email.message}</small>}
          </label>

          <label>
            <span>Master password</span>
            <input
              type="password"
              placeholder="••••••••"
              {...register('masterPassword', { required: 'Master password is required', minLength: 8 })}
            />
            {errors.masterPassword && <small>Master password must be at least 8 characters</small>}
          </label>

          {mode === 'register' && (
            <label>
              <span>Confirm password</span>
              <input
                type="password"
                placeholder="Repeat master password"
                {...register('confirmPassword', {
                  validate: (value) => value === watch('masterPassword') || 'Passwords do not match',
                })}
              />
              {errors.confirmPassword && <small>{errors.confirmPassword.message}</small>}
            </label>
          )}

          {error && <div className="alert">{error}</div>}

          <button className="primary" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : copyDeck.cta}
          </button>
        </form>
      </div>

      <div className="hero-copy">
        <div>
          <p className="eyebrow">Zero-knowledge encryption</p>
          <h2>Store credentials with confidence.</h2>
          <p className="muted">
            Encrypted with AES-256 on the server using your dedicated key. Multi-device ready, built for teams and
            freelancers alike.
          </p>
        </div>
        <ul>
          <li>🔐 Client-side validation before storage</li>
          <li>🌐 Works across desktop & mobile</li>
          <li>🪪 Sessions managed with signed HTTP-only cookies</li>
        </ul>
      </div>
    </div>
  );
};

export default AuthView;
