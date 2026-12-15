import * as Accordion from '@radix-ui/react-accordion'
import { Minus, Plus } from 'lucide-react'
import { questions } from '../data'
import { Index, Reveal } from '../lib/ui'

export function Faq() {
  return (
    <section id="questions" className="section faq" aria-labelledby="questions-title">
      <div className="wrap faq-layout">
        <Reveal className="faq-intro">
          <Index number="05" text="Questions" />
          <h2 id="questions-title" className="title">
            Clear answers
            <span>before you commit.</span>
          </h2>
          <p>
            The practical details about payments, scope and how the studio works. For anything else,{' '}
            <a className="text-link" href="mailto:support@sscodehub.in">
              write to the founders
            </a>
            .
          </p>
        </Reveal>
        <Reveal>
          <Accordion.Root className="faq-list" type="single" defaultValue={questions[0].id} collapsible>
            {questions.map((item) => (
              <Accordion.Item key={item.id} value={item.id} className="faq-item">
                <Accordion.Header>
                  <Accordion.Trigger className="faq-trigger">
                    <span>{item.question}</span>
                    <span className="faq-icon" aria-hidden>
                      <Plus className="plus" size={17} strokeWidth={1.8} />
                      <Minus className="minus" size={17} strokeWidth={1.8} />
                    </span>
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="faq-panel" forceMount>
                  <div className="faq-panel-inner">
                    <p>{item.answer}</p>
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </Reveal>
      </div>
    </section>
  )
}
