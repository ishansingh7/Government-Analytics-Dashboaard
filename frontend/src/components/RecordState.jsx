export default function RecordState({ failed, retry, name }) {
  return <div className="panel p-10 text-center text-slate-600" role="status">
    {failed ? <>Could not load {name}. <button className="text-primary font-bold underline" onClick={retry}>Try again</button></> : 'Loading ' + name + '…'}
  </div>;
}