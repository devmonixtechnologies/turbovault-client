import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const defaultValues = {
  label: '',
  username: '',
  password: '',
  url: '',
  notes: '',
};

const VaultForm = ({ onSubmit, loading }) => {
  const { register, handleSubmit, reset } = useForm({ defaultValues });

  const handleFormSubmit = async (values) => {
    await onSubmit(values);
    toast.success('Entry saved');
    reset(defaultValues);
  };

  return (
    <section className="panel">
      <div className="panel__header">
        <p className="eyebrow">Add credentials</p>
        <h2>Capture another password</h2>
        <p className="muted">We encrypt the secret immediately before sending it over the wire.</p>
      </div>

      <form className="grid" onSubmit={handleSubmit(handleFormSubmit)}>
        <label>
          <span>Label</span>
          <input type="text" placeholder="Finance / Payroll" {...register('label', { required: true })} />
        </label>
        <label>
          <span>Username</span>
          <input type="text" placeholder="user@example.com" {...register('username')} />
        </label>
        <label className="full">
          <span>Password</span>
          <input type="password" placeholder="••••••••" {...register('password', { required: true })} />
        </label>
        <label className="full">
          <span>URL</span>
          <input type="url" placeholder="https://app.company.com" {...register('url')} />
        </label>
        <label className="full">
          <span>Notes</span>
          <textarea rows={3} placeholder="Security questions, OTP backup codes, etc." {...register('notes')} />
        </label>

        <div className="form-actions">
          <button className="primary" type="submit" disabled={loading}>
            {loading ? 'Encrypting…' : 'Save credentials'}
          </button>
          <button type="button" className="ghost" onClick={() => reset(defaultValues)} disabled={loading}>
            Clear
          </button>
        </div>
      </form>
    </section>
  );
};

export default VaultForm;
