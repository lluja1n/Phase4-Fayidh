// M1 – 3.1.1 "Check your email" after an organization signs up (Figure 5.2.3).
// There is no real email service yet, so a "Demo inbox" box shows the link the server created.

import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';

export default function CheckEmail() {
  const { state } = useLocation();
  const { inbox, resendActivation, toast } = useApp();
  const [sending, setSending] = useState(false);
  const email = state?.email;

  if (!email) return <Navigate to="/signup" replace />;
  const link = inbox.activation?.email === email ? inbox.activation.token : null;

  const resend = async () => {
    setSending(true);
    const result = await resendActivation(email);
    setSending(false);
    toast(result.ok ? 'A new activation email has been sent.' : result.error, result.ok ? 'info' : 'error');
  };

  return (
    <div className="auth-page">
      <div className="card auth-card" style={{ textAlign: 'center' }}>
        <div className="icon-circle" aria-hidden="true">✉</div>
        <h1 style={{ fontSize: '1.6rem' }}>Check your email</h1>
        <p className="muted">
          Account created. We sent an activation link to <strong>{email}</strong>. Click the link to activate your account.
        </p>
        <p className="small muted">
          Didn&apos;t get it?{' '}
          <button type="button" className="link-btn" onClick={resend} disabled={sending}>
            Resend email
          </button>
        </p>
        <div className="demo-box" style={{ textAlign: 'left', marginTop: 16 }}>
          <strong>Demo inbox (simulation)</strong>
          <p className="small muted">Fayidh has no email service yet, so open the link here:</p>
          <div className="row">
            {link ? (
              <Link className="btn btn-primary btn-sm" to={`/activate/${link}`}>
                Open activation link
              </Link>
            ) : (
              <span className="small muted">Click &quot;Resend email&quot; to get a new link.</span>
            )}
            <Link className="btn btn-sm" to="/activate/invalid-link">
              Open an invalid link
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
