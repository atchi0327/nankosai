import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './legacy.css';

// デプロイ更新後などに古いキャッシュファイルを読んで白画面になるのを防ぐ自動リロード
window.addEventListener('vite:preloadError', () => {
  const reloaded = sessionStorage.getItem('vite_preload_reloaded');
  if (!reloaded) {
    sessionStorage.setItem('vite_preload_reloaded', 'true');
    window.location.reload();
  }
});

// 正常に読み込めたらフラグをリセット
window.addEventListener('load', () => {
  sessionStorage.removeItem('vite_preload_reloaded');
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
