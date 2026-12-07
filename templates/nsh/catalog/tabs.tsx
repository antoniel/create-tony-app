import { Tab, TabList, TabPanel, Tabs } from '../behaviors/components/tabs'
import { Label, row, field } from './controls'

const panels = {
  Overview: 'Project and team information.',
  History: 'Latest updates appear here.',
}

export function TabsPreview() {
  return (
    <Tabs defaultValue="Overview" style={{ gap: 8 }}>
      <TabList style={row}>
        {Object.keys(panels).map((choice) => (
          <Tab
            value={choice}
            style={field()}
            stateStyle={(tab) => tab.selected && { backgroundColor: '#e4d4be' }}
          >
            <Label>{choice}</Label>
          </Tab>
        ))}
      </TabList>
      {Object.entries(panels).map(([choice, text]) => (
        <TabPanel value={choice}>
          <Label>{text}</Label>
        </TabPanel>
      ))}
    </Tabs>
  )
}
