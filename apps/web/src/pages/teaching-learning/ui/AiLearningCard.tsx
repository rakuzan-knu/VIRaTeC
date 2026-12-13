import { Tag } from '@/shared/ui/Tag';
import { useTeachingMessages } from '../model/messages';
import { RESOURCE_CARD_CLASS, RESOURCE_TITLE_CLASS } from './styles';

export function AiLearningCard() {
  const t = useTeachingMessages();

  return (
    <article className={RESOURCE_CARD_CLASS}>
      <Tag color="cyan" label={t.soon} />
      <h3 className={RESOURCE_TITLE_CLASS}>{t.ai}</h3>
      <p className="text-text-muted">{t.aiText}</p>
    </article>
  );
}
