import "../styles/globals.css";
import { useEffect } from "react";

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    // Forzar tema oscuro
    document.documentElement.classList.add("dark");
  }, []);

  return <Component {...pageProps} />;
}

export default MyApp;
