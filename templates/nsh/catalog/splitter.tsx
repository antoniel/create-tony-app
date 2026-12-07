import { ResizablePanel, ResizablePanelGroup } from 'nsh/base'
import { Brand } from '../tokens'
import { Label } from './controls'

export function SplitterPreview() {
  return (
    <ResizablePanelGroup
      axis="horizontal"
      style={{ height: 60 }}
      handleStyle={{ width: 2, marginHorizontal: 8, backgroundColor: Brand().border }}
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
