import { mount, signal, Text, View } from 'nsh'
import { Accordion, AccordionPanel, AccordionTrigger } from './components/accordion'
import { Choice, ChoiceItem } from './components/choice'
import { Menu, MenuItem, MenuPopup, MenuTrigger } from './components/menu'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from './components/popover'
import { Rating, RatingStar } from './components/rating'
import { Select, SelectOption, SelectPopup, SelectTrigger } from './components/select'
import { Tab, TabList, TabPanel, Tabs } from './components/tabs'
import { Checkbox, Switch, Toggle } from './components/toggle'

// Every primitive once, for `behaviors.test.tsx`.
function Behaviors() {
  const rated = signal('')
  const controlled = signal('a')
  const refused = signal(0)
  const action = signal('')
  const fruit = signal('')
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Rating
        defaultValue={2}
        onValueChange={(value, details) => rated.set(`${value}:${details.reason}`)}
      >
        {[1, 2, 3, 4, 5].map((value) => (
          <RatingStar
            value={String(value)}
            testID={'star-' + value}
            accessibilityLabel={value + ' stars'}
            render={(flags) => <Text>{flags.filled ? '★' : '☆'}</Text>}
          />
        ))}
      </Rating>
      <Text>{'rated ' + rated()}</Text>

      <Choice value={controlled()} onValueChange={(value) => controlled.set(value)}>
        {['a', 'b', 'c'].map((value) => (
          <ChoiceItem value={value} disabled={value === 'b'} testID={'choice-' + value}>
            <Text>{'choice ' + value}</Text>
          </ChoiceItem>
        ))}
      </Choice>
      <Text>{'chosen ' + controlled()}</Text>

      <Choice
        defaultValue="x"
        onValueChange={(_, details) => {
          refused.update((count) => count + 1)
          details.cancel()
        }}
      >
        {['x', 'y'].map((value) => (
          <ChoiceItem value={value} testID={'locked-' + value}>
            <Text>{'locked ' + value}</Text>
          </ChoiceItem>
        ))}
      </Choice>
      <Text>{'refused ' + refused()}</Text>

      <Tabs defaultValue="one">
        <TabList style={{ flexDirection: 'row', gap: 8 }}>
          {['one', 'two', 'three'].map((value) => (
            <Tab value={value} testID={'tab-' + value}>
              <Text>{'tab ' + value}</Text>
            </Tab>
          ))}
        </TabList>
        {['one', 'two', 'three'].map((value) => (
          <TabPanel value={value}>
            <Text>{'panel ' + value}</Text>
          </TabPanel>
        ))}
      </Tabs>

      <Checkbox
        testID="checkbox"
        render={(flags) => <Text>{flags.checked ? 'checked' : 'unchecked'}</Text>}
      />
      <Switch
        testID="switch"
        defaultChecked
        render={(flags) => <Text>{flags.checked ? 'on' : 'off'}</Text>}
      />
      <Toggle testID="toggle" render={(flags) => <Text>{flags.checked ? 'bold' : 'plain'}</Text>} />

      <Accordion defaultValue={['first']} multiple={false}>
        {['first', 'second'].map((value) => (
          <View>
            <AccordionTrigger value={value} testID={'section-' + value}>
              <Text>{'section ' + value}</Text>
            </AccordionTrigger>
            <AccordionPanel value={value}>
              <Text>{'body ' + value}</Text>
            </AccordionPanel>
          </View>
        ))}
      </Accordion>

      <Menu onSelect={(value) => action.set(value)}>
        <MenuTrigger testID="menu-trigger">
          <Text>Actions</Text>
        </MenuTrigger>
        <MenuPopup style={{ backgroundColor: '#ffffff', padding: 8 }}>
          {['Rename', 'Duplicate', 'Delete'].map((value) => (
            <MenuItem value={value} testID={'menu-' + value}>
              <Text>{value}</Text>
            </MenuItem>
          ))}
        </MenuPopup>
      </Menu>
      <Text>{'action ' + action()}</Text>

      <Select defaultValue="Banana" onValueChange={(value) => fruit.set(value)}>
        <SelectTrigger testID="select-trigger">
          <Text>Fruit</Text>
        </SelectTrigger>
        <SelectPopup style={{ backgroundColor: '#ffffff', padding: 8 }}>
          {['Apple', 'Banana', 'Cherry'].map((value) => (
            <SelectOption
              value={value}
              testID={'option-' + value}
              render={(flags) => <Text>{(flags.selected ? '✓ ' : '') + value}</Text>}
            />
          ))}
        </SelectPopup>
      </Select>
      <Text>{'fruit ' + fruit()}</Text>

      <Popover>
        <PopoverTrigger testID="popover-trigger">
          <Text>Details</Text>
        </PopoverTrigger>
        <PopoverContent style={{ backgroundColor: '#ffffff', padding: 8 }}>
          <Text>Popover body</Text>
          <PopoverClose testID="popover-close">
            <Text>Done</Text>
          </PopoverClose>
        </PopoverContent>
      </Popover>
    </View>
  )
}

mount(Behaviors)
