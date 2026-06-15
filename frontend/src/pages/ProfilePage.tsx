import { useEffect, useState } from 'react';
import { getErrorMessage, useAuth } from '../context/AuthContext';
import { usersApi } from '../lib/api';
import { uploadImageAndGetUrl } from '../lib/upload';
import { UserAvatar } from '../components/UserAvatar';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setAvatarUrl(user.avatarUrl ?? '');
    }
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadImageAndGetUrl(file);
      setAvatarUrl(url);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');
    try {
      await usersApi.editProfile({
        fullName,
        password,
        ...(avatarUrl && { avatarUrl }),
      });
      await refreshUser();
      setPassword('');
      setMessage('Профиль обновлён');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-gray-900">Личный кабинет</h1>
      <p className="mt-1 text-sm text-gray-500">{user.email}</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {message && (
          <p className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-800">
            {message}
          </p>
        )}
        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>
        )}

        <div className="flex items-center gap-4">
          <UserAvatar src={avatarUrl} name={fullName || user.fullName} size="lg" />
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Аватар
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              disabled={uploading}
              className="mt-1 text-sm"
            />
            {uploading && (
              <p className="text-xs text-gray-500">Загрузка на сервер…</p>
            )}
          </div>
        </div>

        <Input
          label="Имя"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          label="Новый пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          placeholder="Введите пароль для подтверждения изменений"
        />
        <Button type="submit" loading={loading}>
          Сохранить
        </Button>
      </form>
    </div>
  );
}
