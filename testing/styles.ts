import type { AlertProps } from '../registry/ui/contract/alert'
import type { AvatarProps } from '../registry/ui/contract/avatar'
import type { ButtonLinkProps, ButtonProps } from '../registry/ui/contract/button'
import type { CheckboxGroupProps, CheckboxProps } from '../registry/ui/contract/checkbox'
import type {
  ConfirmDialogProps,
  DialogBodyProps,
  DialogFooterProps,
  DialogProps,
} from '../registry/ui/contract/dialog'
import type { EmptyProps } from '../registry/ui/contract/empty'
import type { FieldProps } from '../registry/ui/contract/field'
import type { InputProps } from '../registry/ui/contract/input'
import type { MenuItemProps, MenuLinkProps, MenuProps, MenuSeparatorProps } from '../registry/ui/contract/menu'
import type { MeterProps } from '../registry/ui/contract/meter'
import type { PaginationProps } from '../registry/ui/contract/pagination'
import type { PopoverProps } from '../registry/ui/contract/popover'
import type { ProgressProps } from '../registry/ui/contract/progress'
import type { UiProviderProps } from '../registry/ui/contract/provider'
import type { RadioGroupProps, RadioProps } from '../registry/ui/contract/radio'
import type { ScrollAreaProps } from '../registry/ui/contract/scroll-area'
import type { SegmentedProps } from '../registry/ui/contract/segmented'
import type { SelectProps } from '../registry/ui/contract/select'
import type { SkeletonProps } from '../registry/ui/contract/skeleton'
import type { SpinnerProps } from '../registry/ui/contract/spinner'
import type { StatusProps } from '../registry/ui/contract/status'
import type { SwitchProps } from '../registry/ui/contract/switch'
import type {
  TableCellProps,
  TableHeadProps,
  TableProps,
  TableRowProps,
  TableSkeletonProps,
} from '../registry/ui/contract/table'
import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from '../registry/ui/contract/tabs'
import type { TagProps } from '../registry/ui/contract/tag'
import type { ToolbarButtonProps, ToolbarProps } from '../registry/ui/contract/toolbar'
import type { TooltipProps } from '../registry/ui/contract/tooltip'
import { Alert as LaperAlert } from '../registry/ui/laper/alert'
import { Avatar as LaperAvatar } from '../registry/ui/laper/avatar'
import { Button as LaperButton, ButtonLink as LaperButtonLink } from '../registry/ui/laper/button'
import { Checkbox as LaperCheckbox, CheckboxGroup as LaperCheckboxGroup } from '../registry/ui/laper/checkbox'
import {
  ConfirmDialog as LaperConfirmDialog,
  Dialog as LaperDialog,
  DialogBody as LaperDialogBody,
  DialogFooter as LaperDialogFooter,
} from '../registry/ui/laper/dialog'
import { Empty as LaperEmpty } from '../registry/ui/laper/empty'
import { Field as LaperField } from '../registry/ui/laper/field'
import { Input as LaperInput } from '../registry/ui/laper/input'
import {
  Menu as LaperMenu,
  MenuItem as LaperMenuItem,
  MenuLink as LaperMenuLink,
  MenuSeparator as LaperMenuSeparator,
} from '../registry/ui/laper/menu'
import { Meter as LaperMeter } from '../registry/ui/laper/meter'
import { Pagination as LaperPagination } from '../registry/ui/laper/pagination'
import { Popover as LaperPopover } from '../registry/ui/laper/popover'
import { Progress as LaperProgress } from '../registry/ui/laper/progress'
import { UiProvider as LaperUiProvider } from '../registry/ui/laper/provider'
import { Radio as LaperRadio, RadioGroup as LaperRadioGroup } from '../registry/ui/laper/radio'
import { ScrollArea as LaperScrollArea } from '../registry/ui/laper/scroll-area'
import { Segmented as LaperSegmented } from '../registry/ui/laper/segmented'
import { Select as LaperSelect } from '../registry/ui/laper/select'
import { Skeleton as LaperSkeleton } from '../registry/ui/laper/skeleton'
import { Spinner as LaperSpinner } from '../registry/ui/laper/spinner'
import { Status as LaperStatus } from '../registry/ui/laper/status'
import { Switch as LaperSwitch } from '../registry/ui/laper/switch'
import {
  Table as LaperTable,
  TableCell as LaperTableCell,
  TableHead as LaperTableHead,
  TableRow as LaperTableRow,
  TableSkeleton as LaperTableSkeleton,
} from '../registry/ui/laper/table'
import {
  Tab as LaperTab,
  TabLink as LaperTabLink,
  Tabs as LaperTabs,
  TabsList as LaperTabsList,
  TabsPanel as LaperTabsPanel,
} from '../registry/ui/laper/tabs'
import { Tag as LaperTag } from '../registry/ui/laper/tag'
import { Toolbar as LaperToolbar, ToolbarButton as LaperToolbarButton } from '../registry/ui/laper/toolbar'
import { Tooltip as LaperTooltip } from '../registry/ui/laper/tooltip'
import { Alert as WrenAlert } from '../registry/ui/wren/alert'
import { Avatar as WrenAvatar } from '../registry/ui/wren/avatar'
import { Button as WrenButton, ButtonLink as WrenButtonLink } from '../registry/ui/wren/button'
import { Checkbox as WrenCheckbox, CheckboxGroup as WrenCheckboxGroup } from '../registry/ui/wren/checkbox'
import {
  ConfirmDialog as WrenConfirmDialog,
  Dialog as WrenDialog,
  DialogBody as WrenDialogBody,
  DialogFooter as WrenDialogFooter,
} from '../registry/ui/wren/dialog'
import { Empty as WrenEmpty } from '../registry/ui/wren/empty'
import { Field as WrenField } from '../registry/ui/wren/field'
import { Input as WrenInput } from '../registry/ui/wren/input'
import {
  Menu as WrenMenu,
  MenuItem as WrenMenuItem,
  MenuLink as WrenMenuLink,
  MenuSeparator as WrenMenuSeparator,
} from '../registry/ui/wren/menu'
import { Meter as WrenMeter } from '../registry/ui/wren/meter'
import { Pagination as WrenPagination } from '../registry/ui/wren/pagination'
import { Popover as WrenPopover } from '../registry/ui/wren/popover'
import { Progress as WrenProgress } from '../registry/ui/wren/progress'
import { UiProvider as WrenUiProvider } from '../registry/ui/wren/provider'
import { Radio as WrenRadio, RadioGroup as WrenRadioGroup } from '../registry/ui/wren/radio'
import { ScrollArea as WrenScrollArea } from '../registry/ui/wren/scroll-area'
import { Segmented as WrenSegmented } from '../registry/ui/wren/segmented'
import { Select as WrenSelect } from '../registry/ui/wren/select'
import { Skeleton as WrenSkeleton } from '../registry/ui/wren/skeleton'
import { Spinner as WrenSpinner } from '../registry/ui/wren/spinner'
import { Status as WrenStatus } from '../registry/ui/wren/status'
import { Switch as WrenSwitch } from '../registry/ui/wren/switch'
import {
  Table as WrenTable,
  TableCell as WrenTableCell,
  TableHead as WrenTableHead,
  TableRow as WrenTableRow,
  TableSkeleton as WrenTableSkeleton,
} from '../registry/ui/wren/table'
import {
  Tab as WrenTab,
  TabLink as WrenTabLink,
  Tabs as WrenTabs,
  TabsList as WrenTabsList,
  TabsPanel as WrenTabsPanel,
} from '../registry/ui/wren/tabs'
import { Tag as WrenTag } from '../registry/ui/wren/tag'
import { Toolbar as WrenToolbar, ToolbarButton as WrenToolbarButton } from '../registry/ui/wren/toolbar'
import { Tooltip as WrenTooltip } from '../registry/ui/wren/tooltip'

// Every style, by what it gives for the contract. A style is held to it twice: here by its
// types, and by the tests beside the contract (registry/ui/contract/*.test.tsx), which run
// once for each style listed here. The build refuses a style that is not (scripts/registry.ts).

/** The contract: what each of its components takes. */
interface Contract {
  Alert: AlertProps
  Avatar: AvatarProps
  Button: ButtonProps
  ButtonLink: ButtonLinkProps
  Checkbox: CheckboxProps
  CheckboxGroup: CheckboxGroupProps
  ConfirmDialog: ConfirmDialogProps
  Dialog: DialogProps
  DialogBody: DialogBodyProps
  DialogFooter: DialogFooterProps
  Empty: EmptyProps
  Field: FieldProps
  Input: InputProps
  Menu: MenuProps
  MenuItem: MenuItemProps
  MenuLink: MenuLinkProps
  MenuSeparator: MenuSeparatorProps
  Meter: MeterProps
  Pagination: PaginationProps
  Popover: PopoverProps
  Progress: ProgressProps
  Radio: RadioProps
  RadioGroup: RadioGroupProps
  ScrollArea: ScrollAreaProps
  Segmented: SegmentedProps
  /** Held to its widest values, so a style's Select takes an option standing for none. */
  Select: SelectProps<string | null>
  Skeleton: SkeletonProps
  Spinner: SpinnerProps
  Status: StatusProps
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
  Toolbar: ToolbarProps
  ToolbarButton: ToolbarButtonProps
  Tooltip: TooltipProps
  UiProvider: UiProviderProps
}

/** What a style gives: a component to each of the contract's, to which all the contract says can be passed. */
export type Style = { [Name in keyof Contract]: React.ComponentType<Contract[Name]> }

/**
 * That a component can be passed the contract's props does not say it takes them: one that
 * took none would be passed them all the same. So each must also name every prop the contract
 * names, and a style is given here as its components, which fit only if none of them leaves
 * one out. What a style takes beyond the contract is its own.
 */
type Conforming<Given extends Style> = {
  [Name in keyof Contract]: Exclude<keyof Contract[Name], keyof React.ComponentProps<Given[Name]>> extends never
    ? Given[Name]
    : { leavesOut: Exclude<keyof Contract[Name], keyof React.ComponentProps<Given[Name]>> }
}

const style = <Given extends Style>(given: Given & Conforming<Given>): Style => given

export const STYLES: Record<string, Style> = {
  laper: style({
    Alert: LaperAlert,
    Avatar: LaperAvatar,
    Button: LaperButton,
    ButtonLink: LaperButtonLink,
    Checkbox: LaperCheckbox,
    CheckboxGroup: LaperCheckboxGroup,
    ConfirmDialog: LaperConfirmDialog,
    Dialog: LaperDialog,
    DialogBody: LaperDialogBody,
    DialogFooter: LaperDialogFooter,
    Empty: LaperEmpty,
    Field: LaperField,
    Input: LaperInput,
    Menu: LaperMenu,
    MenuItem: LaperMenuItem,
    MenuLink: LaperMenuLink,
    MenuSeparator: LaperMenuSeparator,
    Meter: LaperMeter,
    Pagination: LaperPagination,
    Popover: LaperPopover,
    Progress: LaperProgress,
    Radio: LaperRadio,
    RadioGroup: LaperRadioGroup,
    ScrollArea: LaperScrollArea,
    Segmented: LaperSegmented,
    Select: LaperSelect,
    Skeleton: LaperSkeleton,
    Spinner: LaperSpinner,
    Status: LaperStatus,
    Switch: LaperSwitch,
    Table: LaperTable,
    TableCell: LaperTableCell,
    TableHead: LaperTableHead,
    TableRow: LaperTableRow,
    TableSkeleton: LaperTableSkeleton,
    Tab: LaperTab,
    TabLink: LaperTabLink,
    Tabs: LaperTabs,
    TabsList: LaperTabsList,
    TabsPanel: LaperTabsPanel,
    Tag: LaperTag,
    Toolbar: LaperToolbar,
    ToolbarButton: LaperToolbarButton,
    Tooltip: LaperTooltip,
    UiProvider: LaperUiProvider,
  }),
  wren: style({
    Alert: WrenAlert,
    Avatar: WrenAvatar,
    Button: WrenButton,
    ButtonLink: WrenButtonLink,
    Checkbox: WrenCheckbox,
    CheckboxGroup: WrenCheckboxGroup,
    ConfirmDialog: WrenConfirmDialog,
    Dialog: WrenDialog,
    DialogBody: WrenDialogBody,
    DialogFooter: WrenDialogFooter,
    Empty: WrenEmpty,
    Field: WrenField,
    Input: WrenInput,
    Menu: WrenMenu,
    MenuItem: WrenMenuItem,
    MenuLink: WrenMenuLink,
    MenuSeparator: WrenMenuSeparator,
    Meter: WrenMeter,
    Pagination: WrenPagination,
    Popover: WrenPopover,
    Progress: WrenProgress,
    Radio: WrenRadio,
    RadioGroup: WrenRadioGroup,
    ScrollArea: WrenScrollArea,
    Segmented: WrenSegmented,
    Select: WrenSelect,
    Skeleton: WrenSkeleton,
    Spinner: WrenSpinner,
    Status: WrenStatus,
    Switch: WrenSwitch,
    Table: WrenTable,
    TableCell: WrenTableCell,
    TableHead: WrenTableHead,
    TableRow: WrenTableRow,
    TableSkeleton: WrenTableSkeleton,
    Tab: WrenTab,
    TabLink: WrenTabLink,
    Tabs: WrenTabs,
    TabsList: WrenTabsList,
    TabsPanel: WrenTabsPanel,
    Tag: WrenTag,
    Toolbar: WrenToolbar,
    ToolbarButton: WrenToolbarButton,
    Tooltip: WrenTooltip,
    UiProvider: WrenUiProvider,
  }),
}

/** The styles as a test's cases: each one's name, then what it gives. */
export const EACH_STYLE = Object.entries(STYLES)
