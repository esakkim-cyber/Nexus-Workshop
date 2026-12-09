import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Camera, KeyRound, Mail, ShieldCheck, Trash2, UserCircle } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Avatar from '../components/Avatar';
import Spinner from '../components/Spinner';
import Reveal from '../components/Reveal';
import { useAuth } from '../hooks/useAuth';
import * as userService from '../services/userService';
import { ROLES } from '../utils/constants';
import { formatDateTime } from '../utils/format';

const ROLE_BADGE = {
  [ROLES.ADMIN]:
    'bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30',
  [ROLES.MEMBER]:
    'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
};

export default function Profile() {
  const { user, isAdmin, setUser } = useAuth();

  const [details, setDetails] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
  });
  const [detailsErrors, setDetailsErrors] = useState({});
  const [savingDetails, setSavingDetails] = useState(false);

  const [password, setPassword] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const fileInputRef = useRef(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [removingAvatar, setRemovingAvatar] = useState(false);

  const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // allow re-selecting the same file
    if (!file) return;

    if (!/^image\/(png|jpe?g|gif|webp|avif)$/i.test(file.type)) {
      toast.error('Please choose a PNG, JPG, GIF, WEBP or AVIF image');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('Image must be 5 MB or smaller');
      return;
    }

    setUploadingAvatar(true);
    try {
      const res = await userService.uploadAvatar(user._id, file);
      setUser(res.data.user);
      toast.success('Profile photo updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleAvatarRemove = async () => {
    setRemovingAvatar(true);
    try {
      const res = await userService.deleteAvatar(user._id);
      setUser(res.data.user);
      toast.success('Profile photo removed');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRemovingAvatar(false);
    }
  };

  const updateDetails = (key, value) => setDetails((prev) => ({ ...prev, [key]: value }));
  const updatePassword = (key, value) => setPassword((prev) => ({ ...prev, [key]: value }));

  const handleDetailsSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!details.fullName.trim()) next.fullName = 'Full name is required';
    else if (details.fullName.trim().length < 2) next.fullName = 'Full name is too short';
    if (isAdmin) {
      if (!details.email.trim()) next.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()))
        next.email = 'Enter a valid email address';
    }
    setDetailsErrors(next);
    if (Object.keys(next).length) return;

    setSavingDetails(true);
    try {
      const payload = { fullName: details.fullName.trim() };
      if (isAdmin && details.email.trim() !== user.email) payload.email = details.email.trim();
      const res = await userService.updateUser(user._id, payload);
      setUser(res.data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingDetails(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!password.currentPassword) next.currentPassword = 'Current password is required';
    if (!password.newPassword) next.newPassword = 'New password is required';
    else if (password.newPassword.length < 8) next.newPassword = 'Use at least 8 characters';
    else if (!/[A-Za-z]/.test(password.newPassword) || !/\d/.test(password.newPassword))
      next.newPassword = 'Include at least one letter and one number';
    if (password.newPassword !== password.confirmPassword)
      next.confirmPassword = 'Passwords do not match';
    setPasswordErrors(next);
    if (Object.keys(next).length) return;

    setSavingPassword(true);
    try {
      await userService.updateUser(user._id, {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });
      setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully');
    } catch (err) {
      setPasswordErrors({ form: err.message });
      toast.error(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="My Profile"
        subtitle="Review your account details and manage your password."
      />

      <Reveal className="card flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center">
        <div className="group relative">
          <Avatar name={user?.fullName || ''} size="lg" src={user?.avatarUrl} />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingAvatar}
            aria-label="Upload profile photo"
            className="absolute -bottom-1 -right-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-white shadow-md ring-2 ring-white transition hover:bg-brand-700 disabled:opacity-70 dark:ring-slate-900"
          >
            {uploadingAvatar ? <Spinner className="h-3.5 w-3.5" /> : <Camera className="h-3.5 w-3.5" />}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold text-slate-900 dark:text-white">
            {user?.fullName}
          </p>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
          {user?.avatarUrl && (
            <button
              type="button"
              onClick={handleAvatarRemove}
              disabled={removingAvatar}
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-rose-600 disabled:opacity-70 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {removingAvatar ? 'Removing…' : 'Remove photo'}
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${ROLE_BADGE[user?.role]}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {user?.role}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Joined {formatDateTime(user?.createdAt)}
          </span>
        </div>
      </Reveal>

      <Reveal delay={60} className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleDetailsSubmit} className="card space-y-4 p-6" noValidate>
          <div className="flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Account details
            </h2>
          </div>

          <div>
            <label className="label" htmlFor="fullName">
              Full name
            </label>
            <input
              id="fullName"
              className="input"
              value={details.fullName}
              onChange={(event) => updateDetails('fullName', event.target.value)}
              disabled={savingDetails}
            />
            {detailsErrors.fullName && (
              <p className="mt-1 text-xs text-rose-600">{detailsErrors.fullName}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="email">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                className="input pl-9 disabled:cursor-not-allowed disabled:bg-slate-50 dark:disabled:bg-slate-800/50"
                value={details.email}
                onChange={(event) => updateDetails('email', event.target.value)}
                disabled={savingDetails || !isAdmin}
              />
            </div>
            {detailsErrors.email && (
              <p className="mt-1 text-xs text-rose-600">{detailsErrors.email}</p>
            )}
            {!isAdmin && (
              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Contact an administrator to change your email address.
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={savingDetails}>
              {savingDetails ? (
                <>
                  <Spinner /> Saving…
                </>
              ) : (
                'Save changes'
              )}
            </button>
          </div>
        </form>

        <form onSubmit={handlePasswordSubmit} className="card space-y-4 p-6" noValidate>
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Change password
            </h2>
          </div>

          {passwordErrors.form && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {passwordErrors.form}
            </div>
          )}

          <div>
            <label className="label" htmlFor="currentPassword">
              Current password
            </label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              className="input"
              placeholder="••••••••"
              value={password.currentPassword}
              onChange={(event) => updatePassword('currentPassword', event.target.value)}
              disabled={savingPassword}
            />
            {passwordErrors.currentPassword && (
              <p className="mt-1 text-xs text-rose-600">{passwordErrors.currentPassword}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="newPassword">
              New password
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              className="input"
              placeholder="••••••••"
              value={password.newPassword}
              onChange={(event) => updatePassword('newPassword', event.target.value)}
              disabled={savingPassword}
            />
            {passwordErrors.newPassword && (
              <p className="mt-1 text-xs text-rose-600">{passwordErrors.newPassword}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="confirmPassword">
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              className="input"
              placeholder="••••••••"
              value={password.confirmPassword}
              onChange={(event) => updatePassword('confirmPassword', event.target.value)}
              disabled={savingPassword}
            />
            {passwordErrors.confirmPassword && (
              <p className="mt-1 text-xs text-rose-600">{passwordErrors.confirmPassword}</p>
            )}
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500">
            Use at least 8 characters with one letter and one number.
          </p>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary" disabled={savingPassword}>
              {savingPassword ? (
                <>
                  <Spinner /> Updating…
                </>
              ) : (
                'Update password'
              )}
            </button>
          </div>
        </form>
      </Reveal>
    </div>
  );
}
