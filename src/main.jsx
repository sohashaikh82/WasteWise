import React from 'react';import ReactDOM from 'react-dom/client';import {HashRouter} from 'react-router-dom';import App from './App';import {StoreProvider} from './services/store';import './index.css';
ReactDOM.createRoot(document.getElementById('root')).render(<HashRouter><StoreProvider><App/></StoreProvider></HashRouter>);
