import { useState, useEffect, useCallback } from 'react';

interface TelopOverride {
  fillColor?: string;
  outlineColor?: string;
  outlineWidth?: number;
  fontWeight?: number;
  letterSpacing?: string;
}

interface TelopStyle {
  id: string;
  label: string;
  override: TelopOverride;
}

export function TelopStyleEditor() {
  const [styles, setStyles] = useState<TelopStyle[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<TelopOverride>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fetchStyles = useCallback(async () => {
    const res = await fetch('/api/telop/styles');
    const data: TelopStyle[] = await res.json();
    setStyles(data);
  }, []);

  useEffect(() => {
    fetchStyles();
  }, [fetchStyles]);

  const handleSelect = (styleId: string) => {
    setSelected(styleId);
    const style = styles.find((s) => s.id === styleId);
    setDraft(style?.override ?? {});
    setSaved(false);
  };

  const handleChange = (field: keyof TelopOverride, value: string) => {
    setDraft((prev) => {
      const next = { ...prev };
      if (value === '') {
        delete next[field];
      } else if (field === 'outlineWidth' || field === 'fontWeight') {
        (next as Record<string, unknown>)[field] = parseFloat(value);
      } else {
        (next as Record<string, unknown>)[field] = value;
      }
      return next;
    });
    setSaved(false);
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await fetch(`/api/telop/overrides/${selected}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      setSaved(true);
      await fetchStyles();
    } catch (e) {
      alert('保存に失敗しました: ' + String(e));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!selected) return;
    if (!confirm(`${selected} のオーバーライドをリセットしますか？`)) return;
    await fetch(`/api/telop/overrides/${selected}`, { method: 'DELETE' });
    setDraft({});
    setSaved(false);
    await fetchStyles();
  };

  const selectedStyle = styles.find((s) => s.id === selected);
  const hasOverride = selected && Object.keys(styles.find(s => s.id === selected)?.override ?? {}).length > 0;

  return (
    <div className="flex gap-6 h-full">
      {/* スタイル一覧 */}
      <div className="w-72 flex-shrink-0">
        <h2 className="text-base font-semibold text-gray-800 mb-3">テロップスタイル一覧</h2>
        <div className="space-y-1">
          {styles.map((style) => {
            const isOverridden = Object.keys(style.override).length > 0;
            return (
              <button
                key={style.id}
                onClick={() => handleSelect(style.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  selected === style.id
                    ? 'bg-blue-500 text-white'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <span>{style.label}</span>
                {isOverridden && (
                  <span className={`ml-2 text-xs font-medium ${selected === style.id ? 'text-blue-100' : 'text-blue-500'}`}>
                    ✎ 変更中
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 編集パネル */}
      <div className="flex-1">
        {!selected ? (
          <div className="flex items-center justify-center h-64 text-gray-400">
            ← スタイルを選択してください
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-800">
                {selectedStyle?.label}
              </h2>
              {hasOverride && (
                <button
                  onClick={handleReset}
                  className="text-xs text-red-500 hover:text-red-700 underline"
                >
                  オーバーライドをリセット
                </button>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-sm text-blue-700">
              変更した値は <strong>config/telop-overrides.json</strong> と{' '}
              <strong>src/data/telop-overrides.ts</strong> に保存され、Remotionに即反映されます。
              空欄にすると元のコードの値が使われます。
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* fillColor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  塗り色 (fillColor)
                  <span className="ml-1 text-xs text-gray-400">ソリッドカラーのみ</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={draft.fillColor || '#ffffff'}
                    onChange={(e) => handleChange('fillColor', e.target.value)}
                    className="h-9 w-12 border border-gray-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={draft.fillColor || ''}
                    onChange={(e) => handleChange('fillColor', e.target.value)}
                    placeholder="(デフォルト)"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* outlineColor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  縁取り色 (outlineColor)
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={draft.outlineColor || '#000000'}
                    onChange={(e) => handleChange('outlineColor', e.target.value)}
                    className="h-9 w-12 border border-gray-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={draft.outlineColor || ''}
                    onChange={(e) => handleChange('outlineColor', e.target.value)}
                    placeholder="(デフォルト)"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* outlineWidth */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  縁取り太さ (outlineWidth)
                </label>
                <input
                  type="number"
                  value={draft.outlineWidth ?? ''}
                  onChange={(e) => handleChange('outlineWidth', e.target.value)}
                  placeholder="(デフォルト)"
                  min={0}
                  max={30}
                  step={0.5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              {/* fontWeight */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  フォントウェイト (fontWeight)
                </label>
                <select
                  value={draft.fontWeight ?? ''}
                  onChange={(e) => handleChange('fontWeight', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="">(デフォルト)</option>
                  <option value="400">400 (Regular)</option>
                  <option value="700">700 (Bold)</option>
                  <option value="900">900 (Black)</option>
                </select>
              </div>

              {/* letterSpacing */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  字間 (letterSpacing)
                </label>
                <input
                  type="text"
                  value={draft.letterSpacing || ''}
                  onChange={(e) => handleChange('letterSpacing', e.target.value)}
                  placeholder="例: -0.02em (デフォルト)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* 現在のoverride表示 */}
            {Object.keys(draft).length > 0 && (
              <div className="mt-4 bg-gray-50 rounded-lg p-3">
                <div className="text-xs font-medium text-gray-500 mb-1">現在の設定 (JSON)</div>
                <pre className="text-xs text-gray-700 overflow-x-auto">
                  {JSON.stringify(draft, null, 2)}
                </pre>
              </div>
            )}

            <div className="flex items-center gap-3 mt-5">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 font-medium"
              >
                {saving ? '保存中...' : '保存してRemotionに反映'}
              </button>
              {saved && (
                <span className="text-green-600 text-sm font-medium">✓ 保存しました</span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
