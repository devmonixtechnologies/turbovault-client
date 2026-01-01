import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import classNames from 'classnames';
import { parseApiError } from '../lib/api';

const CopyButton = ({ label, value }) => {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value || '');
      toast.success(`${label} copied`);
    } catch (error) {
      toast.error('Unable to copy');
    }
  };

  return (
    <button type="button" className="ghost" onClick={handleCopy}>
      Copy {label}
    </button>
  );
};

const VaultEntryCard = ({ entry, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [reveal, setReveal] = useState(false);
  const { register, handleSubmit, reset } = useForm({ defaultValues: entry });

  const handleEdit = () => {
    setEditing(true);
    reset(entry);
  };

  const submitEdit = async (values) => {
    try {
      await onUpdate(entry.id, values);
      toast.success('Entry updated');
      setEditing(false);
    } catch (error) {
      toast.error(parseApiError(error));
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete ${entry.label}?`)) return;
    try {
      await onDelete(entry.id);
      toast.success('Entry removed');
    } catch (error) {
      toast.error(parseApiError(error));
    }
  };

  const passwordDisplay = reveal ? entry.password : '•••••••••••';

  return (
    <article className="vault-card">
      <header>
        <div>
          <p className="eyebrow">{entry.username || 'No username'}</p>
          <h3>{entry.label}</h3>
        </div>
        <span className="tag">{dayjs(entry.updatedAt).format('MMM D, YYYY')}</span>
      </header>

      {!editing ? (
        <div className="vault-card__meta">
          {entry.url && (
            <p>
              <span>URL</span>
              <a href={entry.url} target="_blank" rel="noreferrer">
                {entry.url}
              </a>
            </p>
          )}
          <p>
            <span>Password</span>
            <code>{passwordDisplay}</code>
          </p>
          {entry.notes && (
            <p>
              <span>Notes</span>
              <small>{entry.notes}</small>
            </p>
          )}
        </div>
      ) : (
        <form className="grid" onSubmit={handleSubmit(submitEdit)}>
          <label>
            <span>Label</span>
            <input type="text" {...register('label', { required: true })} />
          </label>
          <label>
            <span>Username</span>
            <input type="text" {...register('username')} />
          </label>
          <label className="full">
            <span>Password</span>
            <input type="text" {...register('password', { required: true })} />
          </label>
          <label className="full">
            <span>URL</span>
            <input type="url" {...register('url')} />
          </label>
          <label className="full">
            <span>Notes</span>
            <textarea rows={3} {...register('notes')} />
          </label>
          <div className="form-actions">
            <button className="primary" type="submit">
              Save changes
            </button>
            <button type="button" className="ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {!editing && (
        <div className="entry-actions">
          <CopyButton label="username" value={entry.username} />
          <CopyButton label="password" value={entry.password} />
          <button type="button" className="ghost" onClick={() => setReveal((prev) => !prev)}>
            {reveal ? 'Hide password' : 'Reveal password'}
          </button>
          <button type="button" className="ghost" onClick={handleEdit}>
            Edit
          </button>
          <button type="button" className="ghost danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      )}
    </article>
  );
};

const VaultBoard = ({
  entries,
  pagination,
  loading,
  search,
  onSearch,
  onRefresh,
  onLoadMore,
  onUpdate,
  onDelete,
}) => {
  const totalLabel = useMemo(() => {
    if (!pagination?.total) return 'No entries';
    return `${pagination.total} entr${pagination.total === 1 ? 'y' : 'ies'}`;
  }, [pagination]);

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Your vault</p>
          <h2>Stored passwords</h2>
        </div>
        <div className="board-actions">
          <p className="muted">{totalLabel}</p>
          <input
            type="search"
            placeholder="Search entries"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
          />
          <button className={classNames('ghost', { spinning: loading })} type="button" onClick={onRefresh}>
            Refresh
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">
          <p>No entries match your search.</p>
          {!pagination.total && <p>Add your first credential to get started.</p>}
        </div>
      ) : (
        <>
          <div className="vault-grid">
            {entries.map((entry) => (
              <VaultEntryCard key={entry.id} entry={entry} onUpdate={onUpdate} onDelete={onDelete} />
            ))}
          </div>
          {pagination?.hasMore && (
            <div className="load-more">
              <button className="ghost" type="button" disabled={loading} onClick={onLoadMore}>
                {loading ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
          {pagination && pagination.totalPages > 1 && (
            <div className="pagination-controls">
              <button
                className="ghost"
                type="button"
                disabled={pagination.page <= 1 || loading}
                onClick={() => onSearch?.(search, pagination.page - 1)}
              >
                Previous
              </button>
              <span className="page-info">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                className="ghost"
                type="button"
                disabled={pagination.page >= pagination.totalPages || loading}
                onClick={() => onSearch?.(search, pagination.page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default VaultBoard;
