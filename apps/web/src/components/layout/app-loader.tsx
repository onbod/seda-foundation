import Image from "next/image";
import { LOGO_SRC, SITE_NAME } from "@/lib/site";

/**
 * Full-screen splash shown while the page first loads. It is server-rendered so
 * it paints immediately; the inline script marks <html data-loaded> on window
 * load, and CSS in globals.css fades it out.
 */
export function AppLoader() {
  return (
    <>
      <div id="app-loader" role="status" aria-live="polite">
        <div className="app-loader__spinner">
          <span className="loader" aria-hidden="true" />
          <Image
            src={LOGO_SRC}
            alt=""
            width={128}
            height={125}
            priority
            className="app-loader__logo"
          />
        </div>
        <span className="sr-only">Loading {SITE_NAME}…</span>
      </div>
      <script
        dangerouslySetInnerHTML={{
          // Minimum display time: 5s on a visitor's first load, 3s on the home
          // page after that, otherwise just until the page has loaded.
          __html: `(function(){var h=document.documentElement,m=0;try{if(!localStorage.getItem("seda-visited")){m=5000;localStorage.setItem("seda-visited","1")}}catch(e){}if(!m&&location.pathname==="/")m=3000;function s(){h.setAttribute("data-loaded","")}function d(){setTimeout(s,Math.max(0,m-performance.now()))}if(document.readyState==="complete")d();else window.addEventListener("load",d);setTimeout(s,Math.max(8000,m))})()`,
        }}
      />
    </>
  );
}
