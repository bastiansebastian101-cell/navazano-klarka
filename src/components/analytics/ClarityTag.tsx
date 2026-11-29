import Script from 'next/script';

// Microsoft Clarity — heatmaps, scroll depth and session recordings
// (see where visitors click, how far they scroll and where they leave).
// Project ID is public (it's in the page source anyway); NEXT_PUBLIC_CLARITY_ID in Vercel overrides it.
const CLARITY_PROJECT_ID = 'zl6x3zmlqo';

export function ClarityTag() {
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID || CLARITY_PROJECT_ID;
  if (!clarityId || !/^[a-z0-9]+$/i.test(clarityId)) return null;

  return (
    <Script id="microsoft-clarity" strategy="afterInteractive">
      {`(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "${clarityId}");`}
    </Script>
  );
}
