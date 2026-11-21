import React, { useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';

interface AuthScreenProps {
  mode: 'instant' | 'local';
  onSendMagicCode?: (email: string) => Promise<unknown>;
  onVerifyMagicCode?: (email: string, code: string) => Promise<unknown>;
  onLocalSignIn?: (email: string) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  mode,
  onSendMagicCode,
  onVerifyMagicCode,
  onLocalSignIn,
}) => {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const isValidEmail = (value: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!isValidEmail(cleaned)) {
      setError('Ingresa un correo electrónico válido.');
      return;
    }

    setError(null);
    setInfo(null);

    if (mode === 'local' && onLocalSignIn) {
      onLocalSignIn(cleaned);
      return;
    }

    if (mode === 'instant' && onSendMagicCode) {
      setLoading(true);
      try {
        await onSendMagicCode(cleaned);
        setStep('code');
        setInfo(`Enviamos un código de verificación a ${cleaned}.`);
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'No se pudo enviar el código. Intenta nuevamente.';
        setError(msg);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = code.trim();
    if (!cleanedCode) {
      setError('Ingresa el código de verificación que llegó a tu correo.');
      return;
    }
    if (!onVerifyMagicCode) return;

    setError(null);
    setLoading(true);
    try {
      await onVerifyMagicCode(email.trim().toLowerCase(), cleanedCode);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Código incorrecto o expirado. Verifica e intenta otra vez.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black px-4 py-10 text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-zinc-800 pb-5">
          <span className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-white p-1">
            <img
              src="/assets/aistudio/image_87a5e2d9.png"
              alt="Logo GPA"
              className="h-full w-full object-contain"
            />
          </span>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-bold tracking-tight text-white">
                GPA
              </span>
              <span className="text-xs font-medium text-zinc-400 truncate">
                RRT-Incorporation
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500">
              Gestor de Gastos Personales · Soles (S/)
            </p>
          </div>
        </div>

        {step === 'email' ? (
          <form onSubmit={handleEmailSubmit} className="mt-6 space-y-5">
            <div>
              <h1 className="font-display text-lg font-semibold text-white">
                Iniciar sesión
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                {mode === 'instant'
                  ? 'Ingresa tu correo electrónico y te enviaremos un código de acceso.'
                  : 'Ingresa tu correo electrónico para acceder a tu control de gastos.'}
              </p>
            </div>

            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-zinc-300"
              >
                Correo electrónico
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="tucorreo@ejemplo.com"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-400" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Enviando código...'
                : mode === 'instant'
                  ? 'Enviar código'
                  : 'Continuar'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleCodeSubmit} className="mt-6 space-y-5">
            <div>
              <h1 className="font-display text-lg font-semibold text-white">
                Verifica tu correo
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                {info ?? `Ingresa el código que enviamos a ${email}.`}
              </p>
            </div>

            <div>
              <label
                htmlFor="login-code"
                className="block text-xs font-medium text-zinc-300"
              >
                Código de verificación
              </label>
              <input
                id="login-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                required
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="123456"
                className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-center font-mono text-base tracking-widest text-white placeholder:text-zinc-600 tabular-nums focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-red-400" role="alert">
                {error}
              </p>
            )}

            <div className="space-y-2.5">
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Verificando...' : 'Verificar e ingresar'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setCode('');
                  setError(null);
                  setInfo(null);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Cambiar correo electrónico
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
