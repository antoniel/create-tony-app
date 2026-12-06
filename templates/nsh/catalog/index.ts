import type { ComponentId } from '../registry'
import type { Component } from 'nsh'
import { AccordionPreview } from './accordion'
import { ActionBarPreview } from './action-bar'
import { AlertPreview } from './alert'
import { AvatarPreview } from './avatar'
import { BadgePreview } from './badge'
import { BlockquotePreview } from './blockquote'
import { BreadcrumbPreview } from './breadcrumb'
import { ButtonPreview } from './button'
import { CardPreview } from './card'
import { CarouselPreview } from './carousel'
import { CheckboxPreview } from './checkbox'
import { CheckboxCardPreview } from './checkbox-card'
import { ClipboardPreview } from './clipboard'
import { CloseButtonPreview } from './close-button'
import { CodePreview } from './code'
import { ColorPickerPreview } from './color-picker'
import { ComboboxPreview } from './combobox'
import { DataListPreview } from './data-list'
import { DialogPreview } from './dialog'
import { DrawerPreview } from './drawer'
import { EmptyStatePreview } from './empty-state'
import { FieldPreview } from './field'
import { FileUploadPreview } from './file-upload'
import { FloatingPanelPreview } from './floating-panel'
import { HeadingPreview } from './heading'
import { HoverCardPreview } from './hover-card'
import { IconButtonPreview } from './icon-button'
import { InputPreview } from './input'
import { InputGroupPreview } from './input-group'
import { KbdPreview } from './kbd'
import { LinkButtonPreview } from './link-button'
import { MenuPreview } from './menu'
import { NativeSelectPreview } from './native-select'
import { NumberInputPreview } from './number-input'
import { PaginationPreview } from './pagination'
import { PasswordInputPreview } from './password-input'
import { PinInputPreview } from './pin-input'
import { PopoverPreview } from './popover'
import { ProgressPreview } from './progress'
import { ProgressCirclePreview } from './progress-circle'
import { ProsePreview } from './prose'
import { QrCodePreview } from './qr-code'
import { RadioPreview } from './radio'
import { RadioCardPreview } from './radio-card'
import { RatingPreview } from './rating'
import { SegmentedControlPreview } from './segmented-control'
import { SelectPreview } from './select'
import { SeparatorPreview } from './separator'
import { SkeletonPreview } from './skeleton'
import { SliderPreview } from './slider'
import { SpinnerPreview } from './spinner'
import { SplitterPreview } from './splitter'
import { StatPreview } from './stat'
import { StatusPreview } from './status'
import { StepperInputPreview } from './stepper-input'
import { StepsPreview } from './steps'
import { SwitchPreview } from './switch'
import { TablePreview } from './table'
import { TabsPreview } from './tabs'
import { TagPreview } from './tag'
import { TagsInputPreview } from './tags-input'
import { TextareaPreview } from './textarea'
import { TimelinePreview } from './timeline'
import { ToasterPreview } from './toaster'
import { TogglePreview } from './toggle'
import { ToggleTipPreview } from './toggle-tip'
import { TooltipPreview } from './tooltip'

export const catalog = {
  accordion: AccordionPreview,
  'action-bar': ActionBarPreview,
  alert: AlertPreview,
  avatar: AvatarPreview,
  badge: BadgePreview,
  blockquote: BlockquotePreview,
  breadcrumb: BreadcrumbPreview,
  button: ButtonPreview,
  card: CardPreview,
  carousel: CarouselPreview,
  checkbox: CheckboxPreview,
  'checkbox-card': CheckboxCardPreview,
  clipboard: ClipboardPreview,
  'close-button': CloseButtonPreview,
  code: CodePreview,
  'color-picker': ColorPickerPreview,
  combobox: ComboboxPreview,
  'data-list': DataListPreview,
  dialog: DialogPreview,
  drawer: DrawerPreview,
  'empty-state': EmptyStatePreview,
  field: FieldPreview,
  'file-upload': FileUploadPreview,
  'floating-panel': FloatingPanelPreview,
  heading: HeadingPreview,
  'hover-card': HoverCardPreview,
  'icon-button': IconButtonPreview,
  input: InputPreview,
  'input-group': InputGroupPreview,
  kbd: KbdPreview,
  'link-button': LinkButtonPreview,
  menu: MenuPreview,
  'native-select': NativeSelectPreview,
  'number-input': NumberInputPreview,
  pagination: PaginationPreview,
  'password-input': PasswordInputPreview,
  'pin-input': PinInputPreview,
  popover: PopoverPreview,
  progress: ProgressPreview,
  'progress-circle': ProgressCirclePreview,
  prose: ProsePreview,
  'qr-code': QrCodePreview,
  radio: RadioPreview,
  'radio-card': RadioCardPreview,
  rating: RatingPreview,
  'segmented-control': SegmentedControlPreview,
  select: SelectPreview,
  separator: SeparatorPreview,
  skeleton: SkeletonPreview,
  slider: SliderPreview,
  spinner: SpinnerPreview,
  splitter: SplitterPreview,
  stat: StatPreview,
  status: StatusPreview,
  'stepper-input': StepperInputPreview,
  steps: StepsPreview,
  switch: SwitchPreview,
  table: TablePreview,
  tabs: TabsPreview,
  tag: TagPreview,
  'tags-input': TagsInputPreview,
  textarea: TextareaPreview,
  timeline: TimelinePreview,
  toaster: ToasterPreview,
  toggle: TogglePreview,
  'toggle-tip': ToggleTipPreview,
  tooltip: TooltipPreview,
} satisfies Record<ComponentId, Component>
