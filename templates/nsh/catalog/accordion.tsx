import { View } from 'nsh'
import { Accordion, AccordionPanel, AccordionTrigger } from '../behaviors/components/accordion'
import { Brand, ring } from '../tokens'
import { Label } from './controls'

const sections = {
  Introduction: 'Start with the design tokens.',
  Usage: 'Edit a component on the canvas.',
}

export function AccordionPreview() {
  return (
    <Accordion defaultValue={['Introduction']}>
      {Object.entries(sections).map(([title, text]) => (
        <View style={{ borderBottomWidth: 1, borderColor: Brand().divider }}>
          <AccordionTrigger
            value={title}
            style={{
              minHeight: 44,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
            focusVisibleStyle={ring()}
            render={(trigger) => (
              <>
                <Label>{title}</Label>
                <Label tone="quiet">{trigger.open ? '−' : '+'}</Label>
              </>
            )}
          />
          <AccordionPanel value={title} style={{ paddingBottom: 12 }}>
            <Label tone="muted">{text}</Label>
          </AccordionPanel>
        </View>
      ))}
    </Accordion>
  )
}
