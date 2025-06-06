import AppRouter from './routes/AppRouter';
import NotificationManager from './components/notifications/NotificationManager';
import { useWebSocket } from './hooks/useWebSocket';

function App() {
  // Initialize WebSocket connection
  useWebSocket();

  return (
    <div className="d-flex flex-column min-vh-100">
      <AppRouter />
      <NotificationManager />
    </div>
  );
}

export default App;