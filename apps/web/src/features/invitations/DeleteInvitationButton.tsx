import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { InvitationDto } from '@invite/shared';
import { Button } from '@/components/ui/Button';
import { useConfirm } from '@/components/ui/ConfirmDialog';
import { useDeleteInvitation } from './api';

/**
 * Permanent delete for invitations that were never paid for. The server enforces the same rule;
 * paid invitations simply do not get the button. The confirmation says what is lost.
 */
export function DeleteInvitationButton({
  invitation,
  onDeleted,
  compact = false,
}: {
  invitation: InvitationDto;
  onDeleted?: () => void;
  /** On a phone show only the icon, to save room beside a title. */
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const remove = useDeleteInvitation();
  const confirm = useConfirm();
  if (invitation.paid) return null;

  const confirmText = t(
    invitation.status === 'PUBLISHED'
      ? 'dashboard.deleteConfirmPublished'
      : 'dashboard.deleteConfirm',
    {
      title: invitation.title,
    },
  );
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={t('dashboard.delete')}
      className={`text-danger-600 hover:bg-danger-50 hover:text-danger-700 ${compact ? 'max-sm:size-9 max-sm:px-0' : ''}`}
      loading={remove.isPending}
      onClick={async () => {
        if (
          await confirm({
            message: confirmText,
            confirmLabel: t('dashboard.delete'),
            tone: 'danger',
          })
        )
          remove.mutate(invitation.id, { onSuccess: () => onDeleted?.() });
      }}
    >
      <Trash2 className="size-4" aria-hidden />
      <span className={compact ? 'max-sm:sr-only' : undefined}>{t('dashboard.delete')}</span>
    </Button>
  );
}
