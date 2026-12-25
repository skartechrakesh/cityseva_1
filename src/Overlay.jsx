import {useEffect,useRef} from 'react';

const focusable='button:not(:disabled):not([tabindex="-1"]), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]';

export default function Overlay({name,close,children,className}) {
  const root=useRef(null);
  useEffect(()=>{
    const trigger=document.activeElement;
    const node=root.current;
    (node.querySelector('input[type=email]') || node.querySelector(focusable) || node).focus({preventScroll:true});
    return ()=>trigger?.focus({preventScroll:true});
  },[]);
  function keydown(e) {
    if (e.key==='Escape') {
      e.stopPropagation();
      close();
    }
    if (e.key!=='Tab') return;
    const controls=Array.from(root.current.querySelectorAll(focusable)).filter(el=>el.getClientRects().length);
    const first=controls[0] || root.current;
    const last=controls.at(-1) || root.current;
    if (e.shiftKey && document.activeElement===first) {
      e.preventDefault();last.focus();
    } else if (!e.shiftKey && document.activeElement===last) {
      e.preventDefault();first.focus();
    }
  }
  return <div ref={root} role="dialog" aria-modal="true" aria-label={name} tabIndex={-1}
    onKeyDown={keydown} className={className}>{children}</div>;
}
