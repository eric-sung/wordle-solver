import { useEffect } from 'react';
import Script from 'next/script';

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

interface AdSenseAdProps {
  slot: string;
  format?: string;
  layout?: string;
  layoutKey?: string;
  style?: React.CSSProperties;
  className?: string;
  responsive?: boolean;
  client: string;
}

export default function AdSenseAd({
  slot,
  format = 'auto',
  layout = '',
  layoutKey = '',
  style = { display: 'block' },
  className = '',
  responsive = false,
  client,
}: AdSenseAdProps) {
  useEffect(() => {
    try {
      if (window.adsbygoogle) {
        window.adsbygoogle.push({});
      }
    } catch (error) {
      console.error('AdSense error:', error);
    }
  }, []);

  // Don't render in development
  if (process.env.NODE_ENV !== 'production') {
    return (
      <div className={`bg-gray-200 p-4 text-center ${className}`} style={style}>
        <p className="text-sm text-gray-600">AdSense Ad - {slot}</p>
      </div>
    );
  }

  return (
    <>
      <ins
        className={`adsbygoogle ${className}`}
        style={style}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-ad-layout={layout}
        data-ad-layout-key={layoutKey}
        data-full-width-responsive={responsive.toString()}
      />
    </>
  );
}
