import '@ananthvk/ui/styles.css';
import './theme.css';
import '@fontsource-variable/anek-latin/wdth.css';
import './style.css';
import { hydrateRoot } from 'react-dom/client';
import { App } from './App.jsx';

hydrateRoot(document.getElementById('root'), <App />);
