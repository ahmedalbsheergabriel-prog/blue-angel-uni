// mine.js — وحدة مساعدة لمنصة Blue Angel Uni
(() => {
  const MINE_KEY = 'bau_mine_meta_v1';

  const EXPECTED_ASSETS = [
    'assets/1000002645.jpg',
    'assets/1000003106.jpg',
    'assets/1000003410.jpg',
    'assets/1000003409.jpg',
    'assets/1000003407.jpg',
    'assets/1000003402.jpg',
    'assets/1000033223.mp4'
  ];

  async function checkAssets() {
    const results = {};
    for (const path of EXPECTED_ASSETS) {
      try {
        const res = await fetch(path, { method: 'HEAD', cache: 'no-store' });
        results[path] = res.ok;
      } catch {
        results[path] = false;
      }
    }
    const meta = { checkedAt: new Date().toISOString(), results };
    localStorage.setItem(MINE_KEY, JSON.stringify(meta));
    return meta;
  }

  function exportBackup(stateKey = 'bau_main_state_v3') {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return;
    const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blue-angel-uni-backup.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function importBackup(file, stateKey = 'bau_main_state_v3') {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('لم يتم اختيار ملف'));
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (!parsed || typeof parsed !== 'object') throw new Error('صيغة غير صالحة');
          localStorage.setItem(stateKey, JSON.stringify(parsed));
          resolve(parsed);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  function bindAutoLock(lockFn, idleMs = 5 * 60 * 1000) {
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (typeof lockFn === 'function') lockFn();
      }, idleMs);
    };
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, reset, { passive: true })
    );
    reset();
  }

  window.BAUMine = {
    EXPECTED_ASSETS,
    checkAssets,
    exportBackup,
    importBackup,
    bindAutoLock
  };

  checkAssets();
})();
