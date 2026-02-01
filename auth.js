/* ============================================
   VibeShield Cases – Auth & credentials
   ============================================ */

window.VibeShieldAuth = (function () {
  'use strict';

  const USERS_KEY = 'vibeshield_users';
  const CURRENT_USER_KEY = 'vibeshield_currentUser';
  const ORDERS_KEY = 'vibeshield_orders';

  // Default users for local testing (bypass fetch if needed)
  const DEFAULT_USERS = [
    { username: 'admin', password: 'admin123', role: 'admin', email: 'admin@vibeshieldcases.com' },
    { username: 'customer', password: 'customer123', role: 'customer', email: 'customer@vibeshieldcases.com' }
  ];

  function getUsers() {
    try {
      const data = localStorage.getItem(USERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function setUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function ensureDefaultUsers() {
    const users = getUsers();
    let modified = false;
    DEFAULT_USERS.forEach(def => {
      if (!users.some(u => u.username.toLowerCase() === def.username.toLowerCase())) {
        users.push(def);
        modified = true;
      }
    });
    if (modified || users.length === 0) {
      setUsers(users);
    }
    return users;
  }

  function addUser(user) {
    const users = getUsers();
    if (users.some((u) => u.username.toLowerCase() === (user.username || '').toLowerCase().trim())) {
      console.warn('User already exists:', user.username);
      return false;
    }
    users.push({
      username: (user.username || '').trim(),
      password: (user.password || '').trim(),
      email: (user.email || '').trim(),
      role: user.role || 'customer',
    });
    setUsers(users);
    return true;
  }

  function getCurrentUser() {
    try {
      const data = localStorage.getItem(CURRENT_USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }

  function logout() {
    setCurrentUser(null);
  }

  function login(username, password) {
    ensureDefaultUsers(); // Ensure defaults exist before checking
    const users = getUsers();
    const u = users.find(
      (x) =>
        x.username.toLowerCase() === (username || '').toLowerCase().trim() &&
        x.password === (password || '').trim()
    );
    if (u) {
      setCurrentUser({ username: u.username, role: u.role, email: u.email });
      return u;
    }
    return null;
  }

  function isAdmin() {
    const u = getCurrentUser();
    return u && u.role === 'admin';
  }

  function loadCredentialsFromFile() {
    // Return a promise that resolves when defaults are ensured
    // We try fetch, but if it fails, we fallback to defaults silently.
    return fetch('credentials.txt')
      .then((r) => (r.ok ? r.text() : Promise.reject('Fetch failed')))
      .then((text) => {
        const users = getUsers();
        const seen = new Set(users.map((u) => u.username.toLowerCase()));
        const lines = text.split(/\r?\n/);
        lines.forEach((line) => {
          line = line.trim();
          if (!line || line.startsWith('#')) return;
          const parts = line.split(',').map((p) => p.trim());
          if (parts.length >= 2) {
            const username = parts[0];
            const password = parts[1];
            const role = parts[2] === 'admin' ? 'admin' : 'customer';
            if (username && password && !seen.has(username.toLowerCase())) {
              users.push({ username, password, email: '', role });
              seen.add(username.toLowerCase());
            }
          }
        });
        setUsers(users);
        ensureDefaultUsers(); // Ensure defaults are also present
      })
      .catch(() => {
        // Fallback: just ensure defaults
        ensureDefaultUsers();
      });
  }

  function getOrders() {
    try {
      const data = localStorage.getItem(ORDERS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function addOrder(order) {
    const orders = getOrders();
    order.id = 'ORD-' + Date.now();
    order.date = new Date().toISOString();
    orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return order.id;
  }

  return {
    getUsers,
    setUsers,
    addUser,
    getCurrentUser,
    setCurrentUser,
    logout,
    login,
    isAdmin,
    loadCredentialsFromFile,
    getOrders,
    addOrder,
    USERS_KEY,
    CURRENT_USER_KEY,
    ORDERS_KEY,
  };
})();
