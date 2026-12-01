// M1 – 3.1.1 Activation link result: "Your account is active" or "This link has expired / is not valid".

import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { LoadingState } from '../../components/ui.jsx';

export default function ActivateAccount() {
  const { token } = useParams();
  const { activateAccount } = useApp();
  const [result, setResult] = useState(null);
  const sentFor = useRef(null);

  // A link can be used only once, so it is sent to the server only once (even in React's development double-run).
  useEffect(() => {
    if (sentFor.current === token) return;
    sentFor.current = token;
    activateAccount(token).then(setResult);
  }, [token, activateAccount]);

  if (!result) {
    return (
      <div className="auth-page">
        <div className="card auth-card">
          <LoadingState label="Activating your account…" />
        </div>
      </div>
    );
  }

  if (!result.ok) {
    const expired = result.code === 'expired';
    return (
      <div className="auth-page">
        <div className="card auth-card" style={{ textAlign: 'center' }}>
          <div className="icon-circle error" aria-hidden="true">!</div>
          <h1 style={{ fontSize: '1.6rem' }}>{expired ? 'This link has expired' : 'This link is not valid'}</h1>
          <p className="muted">Activation links are valid for 24 hours and can be used once. Request a new one below.</p>
          {expired && result.body?.email ? (
            <Link to="/check-email" state={{ email: result.body.email }} className="btn btn-primary btn-block">
              Resend email
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary btn-block">
              Go to Log In
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="card auth-card" style={{ textAlign: 'center' }}>
        <div className="icon-circle success" aria-hidden="true">✓</div>
        <h1 style={{ fontSize: '1.6rem' }}>Your account is active</h1>
        <p className="muted">Your account is active. You can now log in.</p>
        <Link to="/login" className="btn btn-primary btn-block">
          Go to Log In
        </Link>
      </div>
    </div>
  );
}
