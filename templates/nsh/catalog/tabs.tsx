import { Tab, TabList, TabPanel, Tabs } from '../behaviors/components/tabs'
import { Text } from 'nsh'
import { Label, pill, pillStates, pillText, row, selected } from './controls'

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
            style={pill()}
            {...pillStates()}
            stateStyle={(tab) => selected(tab.selected)}
          >
            <Text style={pillText()}>{choice}</Text>
          </Tab>
        ))}
      </TabList>
      {Object.entries(panels).map(([choice, text]) => (
        <TabPanel value={choice}>
          <Label tone="muted">{text}</Label>
        </TabPanel>
      ))}
    </Tabs>
  )
}
