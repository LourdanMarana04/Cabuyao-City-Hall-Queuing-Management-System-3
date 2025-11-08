import React, { useEffect, useState } from 'react';

const Footer = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const date = now.toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' });

  return (
    <footer
      className="fixed bottom-0 left-0 w-full flex items-center justify-center px-6 py-2 text-white font-semibold text-lg"
      style={{
        minHeight: 52,
        zIndex: 50,
        background: 'linear-gradient(90deg, rgba(33, 150, 243, 0.9) 0%, rgba(25, 118, 210, 0.9) 50%, rgba(13, 71, 161, 0.9) 100%)',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
        borderTop: '2px solid rgba(144, 202, 249, 0.4)',
      }}
    >
      <div className="flex items-center gap-2">
        <span>{time}</span>
        <span className="font-bold">|</span>
        <span>{date.toUpperCase ? date.toUpperCase() : date}</span>
      </div>
    </footer>
  );
};

export default Footer;