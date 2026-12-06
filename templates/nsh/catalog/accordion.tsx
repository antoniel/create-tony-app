import { signal } from 'nsh'
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from 'nsh/base'
import { Label, field } from './controls'

export function AccordionPreview() {
  const opened = signal(['Introduction'])
  return (
    <Accordion value={opened()} onChange={(e) => opened.set(e.value)}>
      {['Introduction', 'Usage'].map((title, index) => (
        <AccordionItem value={title}>
          <AccordionHeader>
            <AccordionTrigger style={field()}>
              <Label>{title}</Label>
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Label>
              {index ? 'Edit a component on the canvas.' : 'Start with the design tokens.'}
            </Label>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
