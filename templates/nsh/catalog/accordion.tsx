import { View } from 'nsh'
import { Accordion, AccordionPanel, AccordionTrigger } from '../behaviors/components/accordion'
import { Label, field } from './controls'

const sections = {
  Introduction: 'Start with the design tokens.',
  Usage: 'Edit a component on the canvas.',
}

export function AccordionPreview() {
  return (
    <Accordion defaultValue={['Introduction']}>
      {Object.entries(sections).map(([title, text]) => (
        <View>
          <AccordionTrigger value={title} style={field()}>
            <Label>{title}</Label>
          </AccordionTrigger>
          <AccordionPanel value={title}>
            <Label>{text}</Label>
          </AccordionPanel>
        </View>
      ))}
    </Accordion>
  )
}
