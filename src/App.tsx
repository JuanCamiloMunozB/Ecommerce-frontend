import AppRouter from './routes/AppRouter';
import Header from './components/common/Header';
import Footer from './components/common/Footer';

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="flex-grow-1 py-4">
        <AppRouter />
      </main>
      <Footer />
    </div>
  );
};

export default App;