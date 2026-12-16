'use client';
import { currentAdmin, team, useConsoleVersion } from '@/lib/admin/store';
import SettingsPanel from './settings-panel';

export default function SettingsView() {
  useConsoleVersion();
  const admin = currentAdmin();
  if (!admin) return null;
  const t = team();
  if (!t) return null;
  return (
    <div className="c-page">
      <header className="c-head">
        <div>
          <p className="c-kicker">Studio console</p>
          <h1>Settings</h1>
          <p className="c-lede">Your account, the console team, sessions and sample data.</p>
        </div>
      </header>
      <SettingsPanel
        me={{ id: admin.id, name: admin.name, email: admin.email }}
        members={t.members}
        sessions={t.sessions}
        sample={t.sample}
      />
    </div>
  );
}
