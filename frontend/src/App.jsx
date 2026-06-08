import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import ToastContainer from './components/ToastContainer';
import ConfirmDialog from './components/ConfirmDialog';
import NetworkBanner from './components/NetworkBanner';
import GlobalErrorListener from './components/GlobalErrorListener';

function App() {
  return (
    <BrowserRouter>
      <NetworkBanner />
      <AppRoutes />
      <GlobalErrorListener />
      <ToastContainer />
      <ConfirmDialog />
    </BrowserRouter>
  );
}

export default App;
