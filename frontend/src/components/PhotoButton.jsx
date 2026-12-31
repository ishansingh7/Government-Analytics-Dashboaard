import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import api from '../utils/api';
import './ComplaintDesk.css';

export default function PhotoButton({ fileKey, children }) {
  const dialog = useRef(null);
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function open() {
    setFailed(false);
    dialog.current.showModal();
    try {
      const { data } = await api.get('/complaints/upload', {
        params: { key: fileKey }, responseType: 'blob',
      });
      if (dialog.current?.open) setUrl(URL.createObjectURL(data));
    } catch {
      setFailed(true);
    }
  }

  return <span className="case-files">
    <button type="button" onClick={open}>{children}</button>
    <dialog ref={dialog} onClose={() => setUrl('')} aria-label="Complaint attachment">
      <button type="button" aria-label="Close attachment" onClick={() => dialog.current.close()}><X size={20}/></button>
      {url ? <img src={url} alt="Citizen attachment"/> :
        <p>{failed ? 'Unable to load photo.' : 'Loading photo…'}</p>}
    </dialog>
  </span>;
}
