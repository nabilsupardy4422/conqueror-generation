import { useState } from 'react';

export interface FaqItem {
  questionId: string;
  answerId: string;
  question: string;
  answerHtml: string;
}

export function Faq({ items, initialActiveId }: { items: readonly FaqItem[]; initialActiveId: string | null }) {
  const [activeId, setActiveId] = useState<string | null>(initialActiveId);
  return items.map(item => {
    const open = activeId === item.questionId;
    return <div className="faq__item" key={item.questionId}>
      <h3 className="faq__heading">
        <button className="faq__question" id={item.questionId} aria-controls={item.answerId}
          aria-expanded={open} onClick={() => setActiveId(open ? null : item.questionId)}>
          <span>{item.question}</span><span className="faq__icon" aria-hidden="true" />
        </button>
      </h3>
      {/* Trusted repository HTML only: preserve the original story and no-JS source. */}
      <div className="faq__answer" id={item.answerId} role="region" aria-labelledby={item.questionId}
        hidden={!open} dangerouslySetInnerHTML={{ __html: item.answerHtml }} />
    </div>;
  });
}
