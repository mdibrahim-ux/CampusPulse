'use client';

import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { getTracker, saveTracker } from '@/lib/storage';
import { useToast } from '@/components/ui/toast';

export function SaveSchemeButton({
  schemeId,
  schemeTitle,
  variant = 'icon',
}: {
  schemeId: string;
  schemeTitle: string;
  variant?: 'icon' | 'pill';
}) {
  const [saved, setSaved] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const sync = () => setSaved(getTracker().some((item) => item.opportunityId === schemeId));
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('campuspulse-tracker', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('campuspulse-tracker', sync);
    };
  }, [schemeId]);

  const toggle = () => {
    const current = getTracker();
    const exists = current.some((item) => item.opportunityId === schemeId);
    const next = exists
      ? current.filter((item) => item.opportunityId !== schemeId)
      : [
          ...current,
          {
            opportunityId: schemeId,
            status: 'Interested' as const,
            notes: '',
            nextAction: 'Read the official scheme guideline and verify eligibility',
            reminderDate: '',
            updatedAt: new Date().toISOString(),
          },
        ];

    saveTracker(next);
    setSaved(!exists);
    window.dispatchEvent(new Event('campuspulse-tracker'));
    showToast(
      exists ? `Removed ${schemeTitle} from My Applications` : `Saved ${schemeTitle} to My Applications`,
      exists ? 'default' : 'success'
    );
  };

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={saved}
        className={`m3-btn ${saved ? 'm3-btn-tonal' : 'm3-btn-outlined'}`}
      >
        {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
        {saved ? 'Saved in tracker' : 'Save scholarship'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${schemeTitle} from saved scholarships` : `Save ${schemeTitle}`}
      title={saved ? 'Remove from saved' : 'Save scholarship'}
      className={`m3-btn m3-btn-icon ${saved ? 'saved' : ''}`}
    >
      {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
    </button>
  );
}
