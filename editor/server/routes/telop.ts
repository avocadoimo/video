import { Router, Request, Response } from 'express';
import {
  getOverrides,
  saveOverrides,
  PRO_TELOP_STYLE_LIST,
  type TelopOverride,
} from '../services/telopService.js';

export const telopRouter = Router();

// GET /api/telop/styles — スタイル一覧 + 現在のoverride値
telopRouter.get('/styles', (_req: Request, res: Response) => {
  try {
    const overrides = getOverrides();
    const styles = PRO_TELOP_STYLE_LIST.map((s) => ({
      ...s,
      override: overrides[s.id] ?? {},
    }));
    res.json(styles);
  } catch (error) {
    console.error('Error getting telop styles:', error);
    res.status(500).json({ error: 'Failed to get telop styles' });
  }
});

// GET /api/telop/overrides — 全override取得
telopRouter.get('/overrides', (_req: Request, res: Response) => {
  try {
    res.json(getOverrides());
  } catch (error) {
    res.status(500).json({ error: 'Failed to get overrides' });
  }
});

// PUT /api/telop/overrides/:styleId — 特定スタイルのoverride更新
telopRouter.put('/overrides/:styleId', (req: Request, res: Response) => {
  try {
    const { styleId } = req.params;
    const patch = req.body as TelopOverride;
    const overrides = getOverrides();

    // 空のoverride（全フィールドがundefined）はキーごと削除
    const hasValues = Object.values(patch).some((v) => v !== undefined && v !== '' && v !== null);
    if (hasValues) {
      overrides[styleId] = { ...overrides[styleId], ...patch };
    } else {
      delete overrides[styleId];
    }

    saveOverrides(overrides);
    res.json({ ok: true, overrides });
  } catch (error) {
    console.error('Error updating telop override:', error);
    res.status(500).json({ error: 'Failed to update telop override' });
  }
});

// DELETE /api/telop/overrides/:styleId — 特定スタイルのoverride削除
telopRouter.delete('/overrides/:styleId', (req: Request, res: Response) => {
  try {
    const { styleId } = req.params;
    const overrides = getOverrides();
    delete overrides[styleId];
    saveOverrides(overrides);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete telop override' });
  }
});
