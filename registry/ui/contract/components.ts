// The contract as a whole: each of its components, by what it takes, and so what a style gives
// (docs/contract.md). Magpie holds each style to it, and an app that chooses its style as it
// runs is typed by it (style.ts).

import type { ComponentType, ReactNode } from 'react'

import type { AlertProps } from './alert'
import type { AutocompleteProps } from './autocomplete'
import type { AvatarProps } from './avatar'
import type { ButtonLinkProps, ButtonProps } from './button'
import type { CardGridProps, CardLinkProps, CardProps, CardSkeletonProps } from './card'
import type { CheckboxGroupProps, CheckboxProps } from './checkbox'
import type { ColorPickerProps, SwatchProps } from './color'
import type { ComboboxProps } from './combobox'
import type { CommandPaletteProps } from './command'
import type { ConfirmButtonProps } from './confirm-button'
import type { ContextMenuProps } from './context-menu'
import type { CopyButtonProps } from './copy-button'
import type { CopyFieldProps } from './copy-field'
import type { DatePickerProps } from './date-picker'
import type { ConfirmDialogProps, DialogBodyProps, DialogFooterProps, DialogProps } from './dialog'
import type { DrawerBodyProps, DrawerFooterProps, DrawerProps } from './drawer'
import type { EmptyProps } from './empty'
import type { FieldProps } from './field'
import type { DialogFormFooterProps, DialogFormProps, PageFormProps, PageFormSkeletonProps } from './form'
import type { IconButtonLinkProps, IconButtonProps } from './icon-button'
import type { InputProps } from './input'
import type { KbdProps } from './kbd'
import type { LegendItemProps, LegendProps } from './legend'
import type { MenuItemProps, MenuLinkProps, MenuProps, MenuSeparatorProps } from './menu'
import type { MeterProps } from './meter'
import type { NumberFieldProps } from './number-field'
import type { PageLinkProps, PageProps } from './page'
import type { PageSize, PaginationProps } from './pagination'
import type { PaginationLinksProps } from './pagination-links'
import type { PaneItemProps, PaneLinkProps, PaneListProps } from './pane-list'
import type { PasswordInputProps } from './password-input'
import type { PopoverProps } from './popover'
import type { ProgressProps } from './progress'
import type { UiProviderProps } from './provider'
import type { RadioGroupProps, RadioProps } from './radio'
import type { ReadoutProps } from './readout'
import type { RowButtonProps, RowLinkProps, RowListProps, RowListSkeletonProps, RowProps } from './row-list'
import type { ScrollAreaProps } from './scroll-area'
import type { SearchInputProps } from './search'
import type { SectionEmptyProps, SectionProps } from './section'
import type { SegmentedProps } from './segmented'
import type { SelectProps } from './select'
import type { SeparatorProps } from './separator'
import type { FieldGroupProps, SettingRowProps } from './setting-row'
import type { SheetBodyProps, SheetFooterProps, SheetProps } from './sheet'
import type {
  AppShellProps,
  NavButtonProps,
  NavLinkProps,
  SidebarAccountProps,
  SidebarProps,
  SidebarSearchProps,
} from './shell'
import type { SkeletonProps } from './skeleton'
import type { SpinnerProps } from './spinner'
import type { PanelEmptyProps, SplitPageProps } from './split-page'
import type { StatisticProps } from './statistic'
import type { StatusProps } from './status'
import type { SwitchProps } from './switch'
import type { TableCellProps, TableHeadProps, TableProps, TableRowProps, TableSkeletonProps } from './table'
import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from './tabs'
import type { TagProps } from './tag'
import type { TextLinkProps } from './text-link'
import type { TextareaProps } from './textarea'
import type { ToggleGroupProps, ToggleProps } from './toggle-group'
import type { ToolbarButtonProps, ToolbarProps } from './toolbar'
import type { TooltipProps } from './tooltip'

/** The contract: what each of its components takes. */
export interface Contract {
  Alert: AlertProps
  AppShell: AppShellProps
  Autocomplete: AutocompleteProps
  Avatar: AvatarProps
  Button: ButtonProps
  ButtonLink: ButtonLinkProps
  Card: CardProps
  CardGrid: CardGridProps
  CardLink: CardLinkProps
  CardSkeleton: CardSkeletonProps
  Checkbox: CheckboxProps
  CheckboxGroup: CheckboxGroupProps
  ColorPicker: ColorPickerProps
  Combobox: ComboboxProps
  CommandPalette: CommandPaletteProps
  ConfirmButton: ConfirmButtonProps
  ConfirmDialog: ConfirmDialogProps
  ContextMenu: ContextMenuProps
  CopyButton: CopyButtonProps
  CopyField: CopyFieldProps
  DatePicker: DatePickerProps
  Dialog: DialogProps
  DialogBody: DialogBodyProps
  DialogFooter: DialogFooterProps
  DialogForm: DialogFormProps
  DialogFormFooter: DialogFormFooterProps
  Drawer: DrawerProps
  DrawerBody: DrawerBodyProps
  DrawerFooter: DrawerFooterProps
  Empty: EmptyProps
  Field: FieldProps
  FieldGroup: FieldGroupProps
  IconButton: IconButtonProps
  IconButtonLink: IconButtonLinkProps
  Input: InputProps
  Kbd: KbdProps
  Legend: LegendProps
  LegendItem: LegendItemProps
  Menu: MenuProps
  MenuItem: MenuItemProps
  MenuLink: MenuLinkProps
  MenuSeparator: MenuSeparatorProps
  Meter: MeterProps
  NavButton: NavButtonProps
  NavLink: NavLinkProps
  NumberField: NumberFieldProps
  Page: PageProps
  PageForm: PageFormProps
  PageFormSkeleton: PageFormSkeletonProps
  PageLink: PageLinkProps
  Pagination: PaginationProps
  PaginationLinks: PaginationLinksProps
  PaneItem: PaneItemProps
  PaneLink: PaneLinkProps
  PaneList: PaneListProps
  PanelEmpty: PanelEmptyProps
  PasswordInput: PasswordInputProps
  Popover: PopoverProps
  Progress: ProgressProps
  Radio: RadioProps
  RadioGroup: RadioGroupProps
  Readout: ReadoutProps
  Row: RowProps
  RowButton: RowButtonProps
  RowLink: RowLinkProps
  RowList: RowListProps
  RowListSkeleton: RowListSkeletonProps
  ScrollArea: ScrollAreaProps
  SearchInput: SearchInputProps
  Section: SectionProps
  SectionEmpty: SectionEmptyProps
  Segmented: SegmentedProps
  Select: SelectProps
  Separator: SeparatorProps
  SettingRow: SettingRowProps
  Sheet: SheetProps
  SheetBody: SheetBodyProps
  SheetFooter: SheetFooterProps
  Sidebar: SidebarProps
  SidebarAccount: SidebarAccountProps
  SidebarSearch: SidebarSearchProps
  Skeleton: SkeletonProps
  Spinner: SpinnerProps
  SplitPage: SplitPageProps
  Statistic: StatisticProps
  Status: StatusProps
  Swatch: SwatchProps
  Switch: SwitchProps
  Table: TableProps
  TableCell: TableCellProps
  TableHead: TableHeadProps
  TableRow: TableRowProps
  TableSkeleton: TableSkeletonProps
  Tab: TabProps
  TabLink: TabLinkProps
  Tabs: TabsProps
  TabsList: TabsListProps
  TabsPanel: TabsPanelProps
  Tag: TagProps
  TextLink: TextLinkProps
  Textarea: TextareaProps
  Toggle: ToggleProps
  ToggleGroup: ToggleGroupProps
  Toolbar: ToolbarProps
  ToolbarButton: ToolbarButtonProps
  Tooltip: TooltipProps
  UiProvider: UiProviderProps
}

/**
 * The contract's components whose props take a type: what the caller gives them (the options'
 * values, the sizes offered) is what they report back, so a style gives each as generic as
 * the contract's type is.
 */
interface Generic {
  ColorPicker: <Value extends string>(props: ColorPickerProps<Value>) => ReactNode
  Pagination: <Size extends number = PageSize>(props: PaginationProps<Size>) => ReactNode
  Radio: <Value>(props: RadioProps<Value>) => ReactNode
  RadioGroup: <Value>(props: RadioGroupProps<Value>) => ReactNode
  Segmented: <Value extends string>(props: SegmentedProps<Value>) => ReactNode
  Select: <Value extends string | null = string>(props: SelectProps<Value>) => ReactNode
  Toggle: <Value extends string>(props: ToggleProps<Value>) => ReactNode
  ToggleGroup: <Value extends string>(props: ToggleGroupProps<Value>) => ReactNode
}

/** What a style gives: a component to each of the contract's, to which all the contract says can be passed. */
export type Style = Generic & {
  [Name in Exclude<keyof Contract, keyof Generic>]: ComponentType<Contract[Name]>
}
