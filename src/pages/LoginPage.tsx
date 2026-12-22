import { useState, type FormEvent } from 'react';
import { ArrowLeft, LockKeyhole, UserPlus, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

const ADMIN_EMAIL = 'dariusdarell123@gmail.com';

export function LoginPage({ onAuthenticated, onBack }: { onAuthenticated: () => void; onBack: () => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      // Public registration is intentionally restricted: this is the single
      // administrator account allowed to enter the Bottle Hub admin console.
      if (mode === 'signup') {
        if (normalizedEmail !== ADMIN_EMAIL) {
          throw new Error(`Administrator registration is restricted to ${ADMIN_EMAIL}.`);
        }
        if (password.length < 8) {
          throw new Error('Use a password with at least 8 characters.');
        }
        if (password !== confirmPassword) {
          throw new Error('The passwords do not match.');
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;

        if (!data.session) {
          setNotice('Your administrator account has been created. Check your inbox and confirm your email address, then return here to sign in.');
          setMode('signin');
          setPassword('');
          setConfirmPassword('');
          return;
        }

        const { data: admin, error: adminError } = await supabase
          .from('store_admins')
          .select('user_id')
          .eq('user_id', data.user?.id)
          .eq('is_active', true)
          .maybeSingle();

        if (adminError || !admin) {
          await supabase.auth.signOut();
          throw new Error('Your account was created, but administrator access could not be verified. Contact the site owner.');
        }
        onAuthenticated();
        return;
      }

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });
      if (signInError) throw signInError;

      if (normalizedEmail !== ADMIN_EMAIL) {
        await supabase.auth.signOut();
        throw new Error('This email address is not authorised to access the admin console.');
      }

      const { data: admin, error: adminError } = await supabase
        .from('store_admins')
        .select('user_id')
        .eq('user_id', data.user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (adminError || !admin) {
        await supabase.auth.signOut();
        throw new Error('This account is not authorised as a Bottle Hub administrator.');
      }
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-[75vh] flex items-center justify-center px-5 py-14">
      <section className="w-full max-w-md bg-white border border-[#E2DED6] p-7 md:p-9 shadow-sm">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-xs text-[#5C6167]">
          <ArrowLeft size={15} /> Back to store
        </button>
        <div className="mt-8 w-11 h-11 bg-[#1A4B4B] text-white grid place-items-center">
          {mode === 'signin' ? <LockKeyhole size={20} /> : <UserPlus size={20} />}
        </div>
        <p className="mt-6 text-[10px] tracking-[.18em] font-bold text-[#5C6167]">BOTTLE HUB · STORE MANAGEMENT</p>
        <h1 className="mt-2 font-display text-3xl font-bold">
          {mode === 'signin' ? <>Admin <em className="font-normal text-[#1A4B4B]">sign in.</em></> : <>Create <em className="font-normal text-[#1A4B4B]">admin account.</em></>}
        </h1>
        <p className="mt-2 text-sm text-[#5C6167]">
          Only <strong>{ADMIN_EMAIL}</strong> is permitted to register and access this dashboard.
        </p>

        <div className="mt-6 grid grid-cols-2 border border-[#D4CFC5] p-1">
          <button type="button" onClick={() => { setMode('signin'); setError(''); setNotice(''); }} className={`py-2 text-xs font-semibold ${mode === 'signin' ? 'bg-[#1A4B4B] text-white' : 'text-[#5C6167]'}`}>Sign in</button>
          <button type="button" onClick={() => { setMode('signup'); setError(''); setNotice(''); }} className={`py-2 text-xs font-semibold ${mode === 'signup' ? 'bg-[#1A4B4B] text-white' : 'text-[#5C6167]'}`}>Sign up</button>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-5">
          <label className="block text-xs font-semibold">Email address
            <input type="email" required autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} className="mt-2 w-full border border-[#D4CFC5] px-4 py-3 text-sm" placeholder={ADMIN_EMAIL} />
          </label>
          <label className="block text-xs font-semibold">Password
            <input type="password" required minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={event => setPassword(event.target.value)} className="mt-2 w-full border border-[#D4CFC5] px-4 py-3 text-sm" />
          </label>
          {mode === 'signup' && (
            <label className="block text-xs font-semibold">Confirm password
              <input type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className="mt-2 w-full border border-[#D4CFC5] px-4 py-3 text-sm" />
            </label>
          )}
          {error && <p role="alert" className="border border-[#E6C9C5] bg-[#FBF2F1] p-3 text-xs text-[#8F3B32]">{error}</p>}
          {notice && <p role="status" className="border border-[#C9DED8] bg-[#F1F8F5] p-3 text-xs text-[#1A4B4B]">{notice}</p>}
          <button type="submit" disabled={busy} className="w-full bg-[#1A4B4B] text-white py-3.5 text-sm font-semibold disabled:opacity-60">
            {busy ? 'Please wait...' : mode === 'signin' ? 'Sign in to dashboard ↗' : 'Create administrator account ↗'}
          </button>
        </form>
        <p className="mt-5 flex items-center gap-2 text-[11px] text-[#687078]"><ShieldCheck size={14} /> Protected by Supabase authentication and database access policies.</p>
      </section>
    </main>
  );
}
