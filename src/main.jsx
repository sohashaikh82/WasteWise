import React from 'react';
import ReactDOM from 'react-dom/client';
import {HashRouter} from 'react-router-dom';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import {StoreProvider} from './services/store';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <ErrorBoundary><HashRouter><StoreProvider><App/></StoreProvider></HashRouter></ErrorBoundary>);
