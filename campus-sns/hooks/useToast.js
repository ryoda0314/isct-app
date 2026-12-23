import { useState, useEffect } from 'react';
import React from 'react';
import { T, LK } from '../theme.js';
import { I } from '../icons.jsx';

// Module-level pub/sub (no Provider needed)
let _listeners = [];
let _toasts = [];
let _nextId = 1;

function notify() {
  _listeners.forEach(fn => fn([..._toasts]));
}

/** action: { label, onClick } を渡すと、お知らせの右に取り消しなどのボタンが付く（新しいデザインのときだけ表示） */
export function showToast(msg, type = 'error', action = null) {
  const id = _nextId++;
  _toasts = [{ id, type, msg, action }, ..._toasts].slice(0, 3);
  notify();
  setTimeout(() => {
    _toasts = _toasts.filter(t => t.id !== id);
    notify();
  }, action ? 6000 : 4000);
}

export function useToasts() {
  const [toasts, setToasts] = useState([..._toasts]);
  useEffect(() => {
    _listeners.push(setToasts);
    return () => { _listeners = _listeners.filter(fn => fn !== setToasts); };
  }, []);
  return toasts;
}

const colors = { error: '#ef4444', success: '#22c55e' };

export function Toasts() {
  const toasts = useToasts();
  if (!toasts.length) return null;
  if (LK) return (
    <div data-lk-raw="" role="status" style={{ position: 'fixed', left: 16, right: 16, bottom: 'calc(var(--gnav, 76px) + 6px)', zIndex: 9999, display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', gap: 8, pointerEvents: 'none' }}>
      {toasts.slice(0, 2).map(t => (
        <div key={t.id} style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 10, maxWidth: 460, minHeight: 48, padding: '8px 8px 8px 16px', borderRadius: 24, background: T.bg2, boxShadow: `0 0 0 .5px ${T.bdL}, 0 10px 30px rgba(0,0,0,.16)`, color: T.txH, fontSize: 15, animation: 'lkToast .36s cubic-bezier(.32,.72,0,1)' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={t.type === 'success' ? T.green : T.red} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>{t.type === 'success' ? <><circle cx="12" cy="12" r="9.5"/><path d="M8 12.500l2.8 2.800L16 9.5"/></> : <><circle cx="12" cy="12" r="9.5"/><path d="M12 7.500v5.500M12 16.300v.1"/></>}</svg>
          <span style={{ flex: 1, minWidth: 0, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', paddingRight: t.action ? 0 : 8 }}>{t.msg}</span>
          {t.action && <button onClick={() => { _toasts = _toasts.filter(x => x.id !== t.id); notify(); t.action.onClick(); }} style={{ border: 'none', background: 'none', color: T.ink, fontSize: 15, fontWeight: 600, padding: '8px 10px', whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0 }}>{t.action.label}</button>}
        </div>
      ))}
      <style>{'@keyframes lkToast{from{opacity:0;transform:translateY(24px) scale(.96)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){[role=status]>div{animation:none!important}}'}</style>
    </div>
  );
  return (
    <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'none' }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          pointerEvents: 'auto',
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 14px', borderRadius: 8,
          background: T.bg2, border: `1px solid ${colors[t.type] || colors.error}44`,
          boxShadow: '0 4px 12px rgba(0,0,0,.3)',
          color: T.txH, fontSize: 13, fontWeight: 500,
          maxWidth: 320, animation: 'toastIn .2s ease-out',
        }}>
          <span style={{ width: 4, height: 28, borderRadius: 2, background: colors[t.type] || colors.error, flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{t.msg}</span>
          <span onClick={() => { _toasts = _toasts.filter(x => x.id !== t.id); notify(); }}
            style={{ cursor: 'pointer', color: T.txD, display: 'flex', flexShrink: 0 }}>{I.x}</span>
        </div>
      ))}
    </div>
  );
}
