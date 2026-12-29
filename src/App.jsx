import React from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { WoodMartProvider, useWoodMart } from './store/useWoodMartStore.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import EntryFlow from './components/EntryFlow.jsx';
import BuyerApp from './components/BuyerApp.jsx';
import SellerApp from './components/SellerApp.jsx';
import { ToastContainer } from './components/UI.jsx';

class ScreenErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Something went wrong' };
  }
  componentDidCatch() {
    // Render clean in-app recovery instead of a blank screen
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, textAlign: 'center', margin: 'auto' }}>
          <h3 style={{ marginBottom: 8 }}>Display Recovery</h3>
          <p className="text-xs text-muted mb-3">{this.state.message}</p>
          <button
            type="button"
            className="wm-btn wm-btn-primary wm-btn-sm"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              this.props.onRecover?.();
            }}
          >
            Return to WoodMart
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function MobileAppShell() {
  const { state, toasts, dismissToast, setScreen } = useWoodMart();

  const isSplash = state.screen === 'splash';
  const isApp = state.screen === 'app';
  const isEntry = !isSplash && !isApp;

  return (
    <div className="wm-mobile-stage">
      <main className="wm-mobile-app" aria-label="WoodMart Mobile App">
        <div className="wm-app-body">
          <ScreenErrorBoundary onRecover={() => setScreen('role')}>
            {isSplash && (
              <SplashScreen
                key="splash"
                onFinish={() => setScreen('role')}
              />
            )}

            {isEntry && (
              <motion.div
                key="entry-flow"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="wm-screen-pane wm-entry-pane"
              >
                <EntryFlow />
              </motion.div>
            )}

            {isApp && state.role === 'buyer' && (
              <motion.div
                key="buyer-app"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.18 }}
                className="wm-screen-pane"
              >
                <BuyerApp />
              </motion.div>
            )}

            {isApp && state.role === 'seller' && (
              <motion.div
                key="seller-app"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.18 }}
                className="wm-screen-pane"
              >
                <SellerApp />
              </motion.div>
            )}
          </ScreenErrorBoundary>

          <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WoodMartProvider>
        <MobileAppShell />
      </WoodMartProvider>
    </MotionConfig>
  );
}
