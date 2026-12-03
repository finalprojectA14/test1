import { useState } from 'react';
import { useData } from '../../hooks/useData';
import { useAsyncAction } from '../../hooks/useAsyncAction';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { Segmented } from '../../components/common/Tabs';
import { EmptyState } from '../../components/common/EmptyState';
import { NotificationList } from '../../components/common/NotificationList';

export default function Notifications() {
  const { notifications, actions } = useData();
  const [filter, setFilter] = useState('all');
  const [markAll, pending] = useAsyncAction(actions.markAllNotificationsRead, 'All notifications marked as read');
  const unread = notifications.filter((n) => !n.read);
  const list = filter === 'unread' ? unread : filter === 'all' ? notifications : notifications.filter((n) => n.type === filter);

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Assignments, deadlines, comments and evidence reviews."
        actions={unread.length > 0 && <button type="button" className="btn btn-outline-primary" disabled={pending} onClick={() => markAll()}><i className="bi bi-check2-all" /> Mark all as read</button>}
      />
      <Card flush>
        <div className="tn-filterbar">
          <Segmented
            label="Filter notifications"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All', count: notifications.length },
              { value: 'unread', label: 'Unread', count: unread.length },
              { value: 'deadline', label: 'Deadlines' },
              { value: 'overdue', label: 'Overdue' },
              { value: 'comment', label: 'Comments' },
              { value: 'review', label: 'Reviews' },
            ]}
          />
        </div>
        {list.length ? <NotificationList items={list} showActions /> : <EmptyState icon="bi-bell-slash" title={filter === 'unread' ? 'You’re all caught up' : 'No notifications here'} message="New assignments, comments and reviews will show up here." />}
      </Card>
    </>
  );
}
