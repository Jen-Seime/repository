import React, { useCallback, useEffect, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  RefreshCw,
  Sparkles,
  X,
} from '../../components/ui/Icons';
import { extractErrorMessage, toast } from '../../components/ui/Toast';
import type { AiSettings, AiSettingsInput } from '../../types/api.types';

export function AiSettingsPage() {
  const [settings, setSettings] = useState<AiSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  // Form State
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1');
  const [apiKey, setApiKey] = useState('');
  const [textModel, setTextModel] = useState('gpt-4o-mini');
  const [embeddingModel, setEmbeddingModel] = useState('text-embedding-3-small');
  const [embeddingDimensions, setEmbeddingDimensions] = useState<number | string>('');

  // Validation & Test Feedback
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.getAiSettings();
      if (data) {
        setSettings(data);
        setBaseUrl(data.base_url || 'https://api.openai.com/v1');
        setTextModel(data.text_model || 'gpt-4o-mini');
        setEmbeddingModel(data.embedding_model || 'text-embedding-3-small');
        setEmbeddingDimensions(data.embedding_dimensions ?? '');
      }
    } catch (err) {
      toast.error('Gagal memuat konfigurasi AI', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    // Client-side guard: API key required if server has none
    if (!settings?.has_api_key && !apiKey.trim()) {
      setFieldErrors({ api_key: ['API Key wajib diisi untuk konfigurasi awal.'] });
      toast.error('Validasi Gagal', 'API Key wajib diisi.');
      return;
    }

    const dim =
      embeddingDimensions === '' || embeddingDimensions === null || embeddingDimensions === undefined
        ? null
        : Number(embeddingDimensions);

    const payload: AiSettingsInput = {
      base_url: baseUrl.trim(),
      text_model: textModel.trim(),
      embedding_model: embeddingModel.trim(),
      embedding_dimensions: dim,
    };

    if (apiKey.trim()) {
      payload.api_key = apiKey.trim();
    }

    setSaving(true);
    try {
      await adminApi.updateAiSettings(payload);
      toast.success('Pengaturan AI berhasil disimpan');
      setApiKey('');
      await fetchSettings();
    } catch (err) {
      if (err && typeof err === 'object') {
        const errObj = err as {
          response?: { data?: { errors?: Record<string, string[]> } };
        };
        if (errObj.response?.data?.errors) {
          setFieldErrors(errObj.response.data.errors);
        }
      }
      toast.error('Gagal menyimpan pengaturan', extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTestResult(null);
    setTesting(true);
    try {
      const res = await adminApi.testAiConnection();
      if (res.ok) {
        setTestResult({
          ok: true,
          message: res.reply || 'Embedding berhasil dihasilkan.',
        });
        toast.success('Uji Koneksi Berhasil', res.reply || 'Koneksi ke AI Provider valid.');
      } else {
        setTestResult({
          ok: false,
          message: res.message || 'Koneksi ke layanan AI gagal.',
        });
        toast.error('Uji Koneksi Gagal', res.message);
      }
    } catch (err) {
      let errMsg = 'Koneksi ke layanan AI gagal.';
      if (err && typeof err === 'object') {
        const errObj = err as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        errMsg = errObj.response?.data?.message || errObj.message || errMsg;
      }
      setTestResult({
        ok: false,
        message: errMsg,
      });
      toast.error('Uji Koneksi Gagal', errMsg);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 border border-amber-200">
              <Cpu size={22} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                Pengaturan AI
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Konfigurasi LLM dan Embedding untuk Semantic Search skripsi
              </p>
            </div>
          </div>
        </div>

        {/* API Key Status Badge */}
        <div className="flex items-center gap-2">
          {loading ? (
            <div className="h-7 w-32 animate-pulse rounded-full bg-slate-200" />
          ) : settings?.has_api_key ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              API Key Tersimpan
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 border border-amber-200">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              API Key Belum Ada
            </span>
          )}
        </div>
      </div>

      {/* Connection Test Banner Alert */}
      {testResult && (
        <div
          className={`flex items-start justify-between gap-3 rounded-2xl border p-4 sm:p-5 transition-all ${
            testResult.ok
              ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
              : 'bg-rose-50/90 border-rose-300 text-rose-950'
          }`}
          role="alert"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              {testResult.ok ? (
                <CheckCircle2 size={20} className="text-emerald-600" />
              ) : (
                <AlertCircle size={20} className="text-rose-600" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold">
                {testResult.ok ? 'Uji Koneksi Berhasil' : 'Uji Koneksi Gagal'}
              </h3>
              <p className="mt-0.5 text-xs sm:text-sm leading-relaxed opacity-90">
                {testResult.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTestResult(null)}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-200/50 hover:text-slate-800"
            aria-label="Tutup notifikasi"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main Settings Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs">
        {loading ? (
          <div className="space-y-6 py-6 animate-pulse">
            <div className="h-10 rounded-xl bg-slate-100" />
            <div className="h-10 rounded-xl bg-slate-100" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-10 rounded-xl bg-slate-100" />
              <div className="h-10 rounded-xl bg-slate-100" />
            </div>
            <div className="h-10 rounded-xl bg-slate-100" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* base_url input */}
            <div>
              <label
                htmlFor="base_url"
                className="block text-xs sm:text-sm font-bold text-slate-800"
              >
                Base URL Provider <span className="text-rose-500">*</span>
              </label>
              <div className="mt-1.5">
                <input
                  id="base_url"
                  name="base_url"
                  type="url"
                  required
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-2xs transition-all focus:outline-none focus:ring-3 ${
                    fieldErrors.base_url
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-amber-500 focus:ring-amber-200'
                  }`}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500 font-medium">
                Contoh: <code className="text-slate-700">https://api.openai.com/v1</code> atau{' '}
                <code className="text-slate-700">https://openrouter.ai/api/v1</code>
              </p>
              {fieldErrors.base_url && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {fieldErrors.base_url[0]}
                </p>
              )}
            </div>

            {/* api_key input */}
            <div>
              <label
                htmlFor="api_key"
                className="block text-xs sm:text-sm font-bold text-slate-800"
              >
                API Key {!settings?.has_api_key && <span className="text-rose-500">*</span>}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="api_key"
                  name="api_key"
                  type={showApiKey ? 'text' : 'password'}
                  required={!settings?.has_api_key}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={
                    settings?.has_api_key
                      ? 'Biarkan kosong jika tidak ingin mengubah key'
                      : 'sk-...'
                  }
                  autoComplete="off"
                  className={`w-full rounded-xl border px-3.5 py-2.5 pr-11 text-sm font-medium text-slate-900 shadow-2xs transition-all focus:outline-none focus:ring-3 ${
                    fieldErrors.api_key
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-amber-500 focus:ring-amber-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 transition-colors"
                  aria-label={showApiKey ? 'Sembunyikan API key' : 'Tampilkan API key'}
                >
                  {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500 font-medium">
                {settings?.has_api_key
                  ? 'API key telah tersimpan di server. Masukkan nilai baru hanya bila ingin menggantinya.'
                  : 'Wajib diisi untuk aktivasi pertama kali.'}
              </p>
              {fieldErrors.api_key && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {fieldErrors.api_key[0]}
                </p>
              )}
            </div>

            {/* Model Fields Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* text_model */}
              <div>
                <label
                  htmlFor="text_model"
                  className="block text-xs sm:text-sm font-bold text-slate-800"
                >
                  Text Model <span className="text-rose-500">*</span>
                </label>
                <div className="mt-1.5">
                  <input
                    id="text_model"
                    name="text_model"
                    type="text"
                    required
                    value={textModel}
                    onChange={(e) => setTextModel(e.target.value)}
                    placeholder="gpt-4o-mini"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-2xs transition-all focus:outline-none focus:ring-3 ${
                      fieldErrors.text_model
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-amber-500 focus:ring-amber-200'
                    }`}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500 font-medium">
                  Contoh: <code className="text-slate-700">gpt-4o-mini</code>
                </p>
                {fieldErrors.text_model && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">
                    {fieldErrors.text_model[0]}
                  </p>
                )}
              </div>

              {/* embedding_model */}
              <div>
                <label
                  htmlFor="embedding_model"
                  className="block text-xs sm:text-sm font-bold text-slate-800"
                >
                  Embedding Model <span className="text-rose-500">*</span>
                </label>
                <div className="mt-1.5">
                  <input
                    id="embedding_model"
                    name="embedding_model"
                    type="text"
                    required
                    value={embeddingModel}
                    onChange={(e) => setEmbeddingModel(e.target.value)}
                    placeholder="text-embedding-3-small"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-2xs transition-all focus:outline-none focus:ring-3 ${
                      fieldErrors.embedding_model
                        ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-300 focus:border-amber-500 focus:ring-amber-200'
                    }`}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500 font-medium">
                  Contoh: <code className="text-slate-700">text-embedding-3-small</code>
                </p>
                {fieldErrors.embedding_model && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">
                    {fieldErrors.embedding_model[0]}
                  </p>
                )}
              </div>
            </div>

            {/* embedding_dimensions */}
            <div>
              <label
                htmlFor="embedding_dimensions"
                className="block text-xs sm:text-sm font-bold text-slate-800"
              >
                Embedding Dimensions <span className="text-xs font-normal text-slate-400">(Opsional)</span>
              </label>
              <div className="mt-1.5">
                <input
                  id="embedding_dimensions"
                  name="embedding_dimensions"
                  type="number"
                  min="1"
                  value={embeddingDimensions ?? ''}
                  onChange={(e) => setEmbeddingDimensions(e.target.value)}
                  placeholder="Biarkan kosong untuk default model"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-2xs transition-all focus:outline-none focus:ring-3 ${
                    fieldErrors.embedding_dimensions
                      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-amber-500 focus:ring-amber-200'
                  }`}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500 font-medium">
                Opsional. Isi jika ingin menentukan dimensi vektor (misal: <span className="font-semibold text-slate-700">1536</span> atau{' '}
                <span className="font-semibold text-slate-700">768</span>). Kosongkan jika memakai bawaan model.
              </p>
              {fieldErrors.embedding_dimensions && (
                <p className="mt-1 text-xs font-semibold text-rose-600">
                  {fieldErrors.embedding_dimensions[0]}
                </p>
              )}
            </div>

            {/* Actions Bar */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing || saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                <RefreshCw size={16} className={testing ? 'animate-spin text-amber-600' : ''} />
                {testing ? 'Menguji Koneksi...' : 'Uji Koneksi'}
              </button>

              <button
                type="submit"
                disabled={saving || testing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-extrabold text-slate-950 shadow-xs hover:bg-amber-400 active:scale-98 transition-all disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    Simpan Pengaturan
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
export default AiSettingsPage;
