import useRecords from '../utils/useRecords';
import RecordState from '../components/RecordState';
import Performance from '../components/Performance';

export default function Leaderboard() {
  const { records, failed, retry } = useRecords('/analytics');
  return <div className="space-y-6">
    <div>
      <h1 className="page-head">Ministry leaderboard</h1>
      <p className="text-slate-600">Compare complaint resolution, project delivery and spending against plan.</p>
    </div>
    {records ? <Performance rows={records.performance}/> : <RecordState failed={failed} retry={retry} name="rankings"/>}
  </div>;
}
