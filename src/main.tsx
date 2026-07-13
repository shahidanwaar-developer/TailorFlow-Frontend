import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SnackbarProvider } from 'notistack';
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from './contexts/ThemeContext.tsx';
import { TailorContextProvider } from './contexts/TailorContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <SnackbarProvider
        autoHideDuration={5000}
        maxSnack={3}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
      >
        <TailorContextProvider>
          <BrowserRouter>
            <div className='max-w-400 mx-auto h-full max-h-[100vh]'>
              <App />
            </div>
          </BrowserRouter>
        </TailorContextProvider>
      </SnackbarProvider>
    </ThemeProvider>
  </StrictMode>,
)
