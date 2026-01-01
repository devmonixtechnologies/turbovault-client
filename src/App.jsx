import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AuthView from './components/AuthView.jsx';
import VaultForm from './components/VaultForm.jsx';
import VaultBoard from './components/VaultBoard.jsx';
import useAuthStore from './store/useAuthStore.js';
import useVaultStore from './store/useVaultStore.js';
import './App.css';

function App() {
  const { user, loading: authLoading, error, login, register, fetchProfile, logout } = useAuthStore();
  const {
    entries,
    pagination,
    loading: vaultLoading,
    fetchEntries,
    addEntry,
    updateEntry,
    deleteEntry,
    loadMore,
  } = useVaultStore();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    (async () => {
      const profile = await fetchProfile();
      if (profile) {
        await fetchEntries({ page: 1, search: '', force: true });
        setSearchQuery('');
      }
    })();
  }, [fetchProfile, fetchEntries]);

  const handleLogin = async (payload) => {
    try {
      await login(payload);
      await fetchEntries({ page: 1, search: '', force: true });
      setSearchQuery('');
      toast.success('Vault unlocked');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRegister = async (payload) => {
    try {
      await register(payload);
      await fetchEntries({ page: 1, search: '', force: true });
      setSearchQuery('');
      toast.success('Vault created');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddEntry = async (payload) => {
    try {
      await addEntry(payload);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleUpdate = async (entryId, payload) => {
    try {
      await updateEntry(entryId, payload);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleDelete = async (entryId) => {
    try {
      await deleteEntry(entryId);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSearchChange = async (value, page = 1) => {
    setSearchQuery(value);
    await fetchEntries({ page, search: value, force: true });
  };

  const handleRefresh = () => fetchEntries({ page: 1, search: searchQuery, force: true });

  if (!user) {
    return (
      <div className="app-shell">
        <AuthView loading={authLoading} error={error} onLogin={handleLogin} onRegister={handleRegister} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">TurboVault</p>
          <h1>Welcome back, {user.email}</h1>
        </div>
        <div className="header-actions">
          <button type="button" className="ghost" onClick={handleRefresh} disabled={vaultLoading}>
            {vaultLoading ? 'Refreshing…' : 'Sync vault'}
          </button>
          <button type="button" className="ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="vault-layout">
        <VaultForm onSubmit={handleAddEntry} loading={vaultLoading} />
        <VaultBoard
          entries={entries}
          loading={vaultLoading}
          pagination={pagination}
          search={searchQuery}
          onSearch={handleSearchChange}
          onRefresh={handleRefresh}
          onLoadMore={loadMore}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}

export default App;
