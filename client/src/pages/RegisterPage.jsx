// src/pages/RegisterPage.jsx

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth.js';
import { Button } from '@/components/ui/Button.jsx';
import { Input }  from '@/components/ui/Input.jsx';
import { Alert }  from '@/components/ui/Alert.jsx';

const INITIAL_FORM = { name: '', email: '', password: '' };

export const RegisterPage = () => {
  const { register }         = useAuth();
  const navigate             = useNavigate();

  const [form,      setForm]      = useState(INITIAL_FORM);
  const [errors,    setErrors]    = useState({});
  const [apiError,  setApiError]  = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim())                    errs.name     = 'Name is required';
    else if (form.name.trim().length > 50)    errs.name     = 'Name is too long';
    if (!form.email)                          errs.email    = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email  = 'Enter a valid email';
    if (!form.password)                       errs.password = 'Password is required';
    else if (form.password.length < 6)        errs.password = 'Minimum 6 characters';
    else if (!/\d/.test(form.password))       errs.password = 'Must contain at least one number';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return; }

    setIsLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      // Handle structured validation errors from the server
      const data = err.response?.data;
      if (data?.errors) {
        const serverErrors = {};
        data.errors.forEach(({ field, message }) => { serverErrors[field] = message; });
        setErrors(serverErrors);
      } else {
        setApiError(data?.error || 'Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4">

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">

        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <span className="text-4xl">⚡</span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-slate-400 mt-1 text-sm">Join CodeArena and start competing</p>
        </div>

        {/* Perks strip */}
        <div className="flex justify-center gap-6 mb-6">
          {[['⚔', 'Live battles'], ['🏆', 'Leaderboard'], ['⭐', 'XP system']].map(([icon, label]) => (
            <div key={label} className="flex items-center gap-1.5 text-xs text-slate-400">
              <span>{icon}</span> {label}
            </div>
          ))}
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">

            <Alert type="error" message={apiError} />

            <Input
              id="name"
              name="name"
              type="text"
              label="Display name"
              placeholder="Alex"
              value={form.name}
              onChange={handleChange}
              error={errors.name}
              autoComplete="name"
              autoFocus
            />

            <Input
              id="email"
              name="email"
              type="email"
              label="Email address"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              autoComplete="email"
            />

            <Input
              id="password"
              name="password"
              type="password"
              label="Password"
              placeholder="Min. 6 characters, 1 number"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="new-password"
            />

            <Button type="submit" loading={isLoading} className="w-full mt-1">
              Create account
            </Button>

            <p className="text-center text-xs text-slate-600">
              By signing up you agree to our Terms of Service
            </p>

          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
};