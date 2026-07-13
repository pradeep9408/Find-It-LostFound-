import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

/**
 * Landing page for the Google OAuth2 redirect.
 * The backend redirects here with ?token=<jwt> on success,
 * or ?error=oauth2_failed when something goes wrong.
 *
 * Route: /oauth2/callback
 */
export default function OAuth2CallbackPage() {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const token = searchParams.get('token');
    const error = searchParams.get('error');

    if (token) {
      login(token);
      navigate('/dashboard', { replace: true });
    } else {
      // Redirect to login with an error flag so the page can show a message
      navigate('/login?error=oauth2_failed', { replace: true });
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-100 flex flex-col items-center justify-center gap-4">
      <div className="p-3 rounded-2xl bg-blue-600 shadow-lg shadow-blue-200">
        <MapPin className="h-8 w-8 text-white" />
      </div>
      <LoadingSpinner text="Completing sign-in…" />
    </div>
  );
}
