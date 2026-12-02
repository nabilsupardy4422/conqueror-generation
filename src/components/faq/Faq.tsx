import { useRef, useState } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import styles from '../closing/Closing.module.css';

export interface FaqItem {
  questionId: string;
  answerId: string;
  question: string;
  answerHtml: string;
}

export function Faq({ items, initialActiveId }: { items: readonly FaqItem[]; initialActiveId: string | null }) {
  const [activeId, setActiveId] = useState<string | null>(initialActiveId);
  const controls=useRef<Array<HTMLButtonElement|null>>([]);
  return items.map((item,index) => {
    const open = activeId === item.questionId;
    return <div className={'faq__item '+styles.faqItem} data-open={open} key={item.questionId}>
      <h3 className="faq__heading">
        <button ref={node=>{controls.current[index]=node;}} type="button" className="faq__question" id={item.questionId} aria-controls={item.answerId}
          onKeyDown={event=>{let next=index;if(event.key==='ArrowDown')next=(index+1)%items.length;else if(event.key==='ArrowUp')next=(index-1+items.length)%items.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=items.length-1;else return;event.preventDefault();controls.current[next]?.focus();}}
          aria-expanded={open} onClick={() => setActiveId(open ? null : item.questionId)}>
          <span className={styles.questionNumber} aria-hidden="true">{String(index+1).padStart(2,'0')}</span><span>{item.question}</span><span className={styles.questionIcon} aria-hidden="true">{open?'−':'+'}</span>
        </button>
      </h3>
      {/* Trusted repository HTML only: preserve the original story and no-JS source. */}
      <Answer item={item} open={open}/>
    </div>;
  });
}

function Answer({item,open}:{item:FaqItem;open:boolean}) {
  const reduced=useReducedMotion();
  return <m.div className="faq__answer" id={item.answerId} role="region" aria-labelledby={item.questionId}
    aria-hidden={!open} inert={!open} initial={false}
    animate={{height:open?'auto':0,opacity:open?1:0}} transition={{duration:reduced?0:.24,ease:[.2,.7,.2,1]}}
    >
    <div className={styles.answerText} dangerouslySetInnerHTML={{__html:item.answerHtml}}/>
  </m.div>;
}
