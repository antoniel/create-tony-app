import { ResizablePanel, ResizablePanelGroup } from 'nsh/base'
import { Label } from './controls'

export function SplitterPreview() {
  return (
    <ResizablePanelGroup
      axis="horizontal"
      style={{ height: 60 }}
      handleStyle={{ width: 8, backgroundColor: '#968775' }}
    >
      <ResizablePanel minSize={40}>
        <Label>Layers</Label>
      </ResizablePanel>
      <ResizablePanel minSize={40}>
        <Label>Canvas</Label>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
