// Shared state for the whole app (Phase 5: data now comes from the Express + MongoDB API).
// Pages read users, listings, requests and categories from here, and call the actions below.
// Every action talks to the server first, then reloads the data, so all pages stay in sync.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, failure, tokenStore } from '../api/client.js';
import { createId } from '../data/mockHelpers.js';
import { LoadingState } from '../components/ui.jsx';

const EMPTY = { users: [], listings: [], requests: [], categories: [] };

// Collects people and listings that arrive inside other objects (owner of a listing, buyer of a request …).
function buildData({ me, categories, listings = [], extraListings = [], users = [], requests = [] }) {
  const userMap = new Map();
  const addUser = (u, extra = {}) => {
    if (!u?.id) return;
    userMap.set(u.id, { ...(userMap.get(u.id) || {}), ...u, ...extra });
  };
  users.forEach((u) => addUser(u));
  listings.forEach((l) => addUser(l.owner));

  const listingMap = new Map();
  for (const l of extraListings) if (l && !listingMap.has(l.id)) listingMap.set(l.id, l);
  for (const l of listings) listingMap.set(l.id, { ...(listingMap.get(l.id) || {}), ...l });

  const requestMap = new Map();
  for (const r of requests) {
    requestMap.set(r.id, r);
    if (r.listing && !listingMap.has(r.listing.id)) listingMap.set(r.listing.id, r.listing);
    addUser(r.requester);
    addUser(r.seller);
    // contact details are sent by the server only after a request is accepted
    const otherId = r.requester?.id || r.seller?.id;
    if (r.contact && otherId) addUser({ id: otherId }, { email: r.contact.email, phone: r.contact.phone, contactName: r.contact.contactName });
  }
  if (me) addUser(me);

  return { categories, users: [...userMap.values()], listings: [...listingMap.values()], requests: [...requestMap.values()] };
}

async function fetchAll(me) {
  const [categories, publicListings] = await Promise.all([api('GET', '/categories'), api('GET', '/listings')]);
  const parts = { me, categories, listings: publicListings };

  if (me?.role === 'admin') {
    const [allListings, users, requests] = await Promise.all([api('GET', '/admin/listings'), api('GET', '/admin/users'), api('GET', '/admin/requests')]);
    return buildData({ ...parts, listings: allListings, users, requests });
  }
  if (me?.role === 'organization') {
    const [mine, incoming, sent] = await Promise.all([api('GET', '/seller/listings'), api('GET', '/seller/requests'), api('GET', '/users/me/requests')]);
    const own = mine.map((l) => ({ ...l, owner: { id: me.id, name: me.name, orgType: me.orgType, city: me.city, status: me.status } }));
    return buildData({ ...parts, listings: [...publicListings, ...own], requests: [...incoming, ...sent] });
  }
  if (me?.role === 'student') {
    return buildData({ ...parts, requests: await api('GET', '/users/me/requests') });
  }
  return buildData(parts);
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [data, setData] = useState(EMPTY);
  const [currentUser, setCurrentUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [inbox, setInbox] = useState({}); // simulated emails: { activation, verification }
  const [toasts, setToasts] = useState([]);
  const meRef = useRef(null);

  const toast = useCallback((message, kind = 'success') => {
    const id = createId('t');
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const setMe = useCallback((user) => {
    meRef.current = user;
    setCurrentUser(user);
  }, []);

  // Reloads everything the current user is allowed to see.
  const refresh = useCallback(async () => {
    setData(await fetchAll(meRef.current));
  }, []);

  // First load: restore the login (if any), then load the data.
  const start = useCallback(async () => {
    setLoadError('');
    try {
      if (tokenStore.get()) {
        try {
          setMe((await api('GET', '/auth/me')).user);
        } catch {
          tokenStore.set(null);
          setMe(null);
        }
      }
      await refresh();
      setReady(true);
    } catch (err) {
      setLoadError(err.message);
    }
  }, [refresh, setMe]);

  useEffect(() => {
    start();
  }, [start]);

  // Runs an API call; on success reloads the data and returns { ok: true, ...response }.
  const run = useCallback(
    async (call, { reload = true } = {}) => {
      try {
        const res = await call();
        // keep simulated emails (activation / verification links) for the demo inbox
        if (res?.demoEmail) setInbox((box) => ({ ...box, [res.demoEmail.kind]: { token: res.demoEmail.token, email: res.user?.email } }));
        if (reload) await refresh();
        return { ok: true, ...(res || {}) };
      } catch (err) {
        if (err.code === 'suspended' && meRef.current) {
          tokenStore.set(null);
          setMe(null);
          await refresh().catch(() => {});
        }
        return failure(err);
      }
    },
    [refresh, setMe],
  );

  /* ---------- M1: accounts ---------- */
  const login = useCallback(
    async (email, password, portal = 'user', mode) => {
      try {
        const res = await api('POST', '/auth/login', { email, password, portal, mode });
        tokenStore.set(res.token);
        // load this user's data first, then switch the pages to the logged-in view
        meRef.current = res.user;
        await refresh();
        setMe(res.user);
        return { ok: true, user: res.user };
      } catch (err) {
        return failure(err);
      }
    },
    [refresh, setMe],
  );

  const logout = useCallback(() => {
    tokenStore.set(null);
    setMe(null);
    setInbox({});
    refresh().catch(() => {});
  }, [refresh, setMe]);

  const registerOrganization = useCallback((form) => run(() => api('POST', '/auth/register/organization', form), { reload: false }), [run]);

  const registerStudent = useCallback(
    async (form) => {
      const result = await run(() => api('POST', '/auth/register/student', form), { reload: false });
      if (result.ok) {
        tokenStore.set(result.token);
        meRef.current = result.user;
        await refresh();
        setMe(result.user);
      }
      return result;
    },
    [run, refresh, setMe],
  );

  const activateAccount = useCallback((token) => run(() => api('POST', `/auth/activate/${encodeURIComponent(token)}`), { reload: false }), [run]);
  const resendActivation = useCallback((email) => run(() => api('POST', '/auth/activation/resend', { email }), { reload: false }), [run]);

  const verifyStudent = useCallback(
    async (token) => {
      const result = await run(() => api('POST', '/auth/verify-student', { token }), { reload: false });
      if (result.ok) setMe(result.user);
      return result;
    },
    [run, setMe],
  );
  const resendVerification = useCallback(() => run(() => api('POST', '/auth/verification/resend'), { reload: false }), [run]);
  const forgotPassword = useCallback((email) => run(() => api('POST', '/auth/forgot-password', { email }), { reload: false }), [run]);

  const updateProfile = useCallback(
    async (changes) => {
      const result = await run(() => api('PUT', '/users/me', changes));
      if (result.ok) setMe(result.user);
      return result;
    },
    [run, setMe],
  );
  const changePassword = useCallback(
    (currentPassword, newPassword) => run(() => api('PUT', '/users/me/password', { currentPassword, newPassword }), { reload: false }),
    [run],
  );

  /* ---------- M3: seller listings (M2: admin removes) ---------- */
  const createListing = useCallback((listing) => run(() => api('POST', '/seller/listings', listing)), [run]);
  const updateListing = useCallback((id, listing) => run(() => api('PUT', `/seller/listings/${id}`, listing)), [run]);
  const removeListing = useCallback(
    (id) => run(() => (meRef.current?.role === 'admin' ? api('PATCH', `/admin/listings/${id}/remove`) : api('DELETE', `/seller/listings/${id}`))),
    [run],
  );

  /* ---------- M4: requests (M1: cancel own) ---------- */
  const createRequest = useCallback(
    ({ listingId, type, quantity, purpose }) => run(() => api('POST', '/requests', { listingId, type, quantity, purpose })),
    [run],
  );
  const cancelRequest = useCallback((id) => run(() => api('PATCH', `/users/me/requests/${id}/cancel`)), [run]);
  const acceptRequest = useCallback((id) => run(() => api('PATCH', `/seller/requests/${id}/accept`)), [run]);
  const rejectRequest = useCallback((id, reason = '') => run(() => api('PATCH', `/seller/requests/${id}/reject`, { reason })), [run]);

  /* ---------- M5: admin ---------- */
  const setUserStatus = useCallback((id, status) => run(() => api('PATCH', `/admin/users/${id}/status`, { status })), [run]);
  const addCategory = useCallback((name, description = '') => run(() => api('POST', '/categories', { name, description })), [run]);
  const updateCategory = useCallback((id, changes) => run(() => api('PUT', `/categories/${id}`, changes)), [run]);
  const deleteCategory = useCallback((id) => run(() => api('DELETE', `/categories/${id}`)), [run]);

  const value = useMemo(
    () => ({
      ...data,
      currentUser,
      inbox,
      toasts,
      toast,
      dismissToast,
      refresh,
      getUser: (id) => data.users.find((u) => u.id === id),
      getListing: (id) => data.listings.find((l) => l.id === id),
      getCategory: (id) => data.categories.find((c) => c.id === id),
      login,
      logout,
      registerOrganization,
      registerStudent,
      activateAccount,
      resendActivation,
      verifyStudent,
      resendVerification,
      forgotPassword,
      updateProfile,
      changePassword,
      createListing,
      updateListing,
      removeListing,
      createRequest,
      cancelRequest,
      acceptRequest,
      rejectRequest,
      setUserStatus,
      addCategory,
      updateCategory,
      deleteCategory,
    }),
    [data, currentUser, inbox, toasts, toast, dismissToast, refresh, login, logout, registerOrganization, registerStudent, activateAccount, resendActivation, verifyStudent, resendVerification, forgotPassword, updateProfile, changePassword, createListing, updateListing, removeListing, createRequest, cancelRequest, acceptRequest, rejectRequest, setUserStatus, addCategory, updateCategory, deleteCategory],
  );

  if (!ready) {
    return (
      <div className="container page">
        {loadError ? (
          <div className="card stack" role="alert" style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.4rem' }}>Unable to load Fayidh</h1>
            <p className="muted">{loadError}</p>
            <button type="button" className="btn btn-primary" onClick={start}>
              Try again
            </button>
          </div>
        ) : (
          <LoadingState label="Loading Fayidh…" />
        )}
      </div>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
