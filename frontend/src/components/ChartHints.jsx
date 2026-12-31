import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './ChartHints.css';

export default function ChartHints({ children }) {
  const root = useRef(null);
  const [tip, setTip] = useState(null);

  useEffect(() => {
    let scrollY = window.scrollY;
    let keyboard = false;
    const hide = () => setTip(null);
    const show = (target, x, y) => {
      scrollY = window.scrollY;
      const el = target?.closest('[data-chart-hint]');
      if (!el || !root.current.contains(el)) return hide();
      const width = Math.min(282, window.innerWidth - 24);
      const left = Math.max(12, Math.min(x + 14, window.innerWidth - width - 12));
      const above = y > window.innerHeight / 2;
      const style = { width, left, ...(above ? { bottom: window.innerHeight - y + 20 } : { top: y + 20 }) };
      setTip({ ...JSON.parse(el.dataset.chartHint), style });
    };
    const pointer = e => {
      keyboard = false;
      const target = e.pointerType === 'touch' ? document.elementFromPoint(e.clientX, e.clientY) : e.target;
      show(target, e.clientX, e.clientY);
    };
    const focus = e => {
      if (!e.target.matches(':focus-visible')) return;
      keyboard = true;
      const box = e.target.getBoundingClientRect();
      show(e.target, box.left + box.width / 2, box.top + box.height / 2);
    };
    const escape = e => { if (e.key === 'Escape') hide(); };
    const listeners = { pointerdown: pointer, pointermove: pointer, pointercancel: hide, focusin: focus,
      focusout: () => { if (keyboard) hide(); }, keydown: escape,
      scroll: () => { if (scrollY !== window.scrollY) hide(); }, resize: hide, blur: hide };
    for (const [name, handler] of Object.entries(listeners)) window.addEventListener(name, handler);
    return () => {
      for (const [name, handler] of Object.entries(listeners)) window.removeEventListener(name, handler);
    };
  }, []);

  return <div className="wrap overview" ref={root}>
    {children}
    {tip && createPortal(<div role="tooltip" className="chart-hint" style={tip.style}>
      <strong>{tip.title}</strong>
      {tip.lines.map(([name, value, color], i) => <div key={i}>
        <i style={{ background: color }}/><span>{name}</span><b>{value}</b>
      </div>)}
    </div>, document.body)}
  </div>;
}
