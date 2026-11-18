import type { AlertProps } from './registry/ui/contract/alert'
import type { AutocompleteProps } from './registry/ui/contract/autocomplete'
import type { AvatarProps } from './registry/ui/contract/avatar'
import type { ButtonLinkProps, ButtonProps } from './registry/ui/contract/button'
import type { CheckboxGroupProps, CheckboxProps } from './registry/ui/contract/checkbox'
import type { ComboboxProps } from './registry/ui/contract/combobox'
import type { CopyButtonProps } from './registry/ui/contract/copy-button'
import type { CopyFieldProps } from './registry/ui/contract/copy-field'
import type { ConfirmDialogProps, DialogBodyProps, DialogFooterProps, DialogProps } from './registry/ui/contract/dialog'
import type { DrawerBodyProps, DrawerFooterProps, DrawerProps } from './registry/ui/contract/drawer'
import type { EmptyProps } from './registry/ui/contract/empty'
import type { FieldProps } from './registry/ui/contract/field'
import type {
  DialogFormFooterProps,
  DialogFormProps,
  PageFormProps,
  PageFormSkeletonProps,
} from './registry/ui/contract/form'
import type { IconButtonLinkProps, IconButtonProps } from './registry/ui/contract/icon-button'
import type { InputProps } from './registry/ui/contract/input'
import type { KbdProps } from './registry/ui/contract/kbd'
import type { MenuItemProps, MenuLinkProps, MenuProps, MenuSeparatorProps } from './registry/ui/contract/menu'
import type { MeterProps } from './registry/ui/contract/meter'
import type { NumberFieldProps } from './registry/ui/contract/number-field'
import type { PageLinkProps, PageProps } from './registry/ui/contract/page'
import type { PageSize, PaginationProps } from './registry/ui/contract/pagination'
import type { PasswordInputProps } from './registry/ui/contract/password-input'
import type { PopoverProps } from './registry/ui/contract/popover'
import type { ProgressProps } from './registry/ui/contract/progress'
import type { UiProviderProps } from './registry/ui/contract/provider'
import type { RadioGroupProps, RadioProps } from './registry/ui/contract/radio'
import type {
  RowButtonProps,
  RowLinkProps,
  RowListProps,
  RowListSkeletonProps,
  RowProps,
} from './registry/ui/contract/row-list'
import type { ScrollAreaProps } from './registry/ui/contract/scroll-area'
import type { SearchInputProps } from './registry/ui/contract/search'
import type { SectionEmptyProps, SectionProps } from './registry/ui/contract/section'
import type { SegmentedProps } from './registry/ui/contract/segmented'
import type { SelectProps } from './registry/ui/contract/select'
import type { FieldGroupProps, SettingRowProps } from './registry/ui/contract/setting-row'
import type { SheetBodyProps, SheetFooterProps, SheetProps } from './registry/ui/contract/sheet'
import type {
  AppShellProps,
  NavButtonProps,
  NavLinkProps,
  SidebarAccountProps,
  SidebarProps,
  SidebarSearchProps,
} from './registry/ui/contract/shell'
import type { SkeletonProps } from './registry/ui/contract/skeleton'
import type { SpinnerProps } from './registry/ui/contract/spinner'
import type { StatusProps } from './registry/ui/contract/status'
import type { SwitchProps } from './registry/ui/contract/switch'
import type {
  TableCellProps,
  TableHeadProps,
  TableProps,
  TableRowProps,
  TableSkeletonProps,
} from './registry/ui/contract/table'
import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from './registry/ui/contract/tabs'
import type { TagProps } from './registry/ui/contract/tag'
import type { TextareaProps } from './registry/ui/contract/textarea'
import type { ToolbarButtonProps, ToolbarProps } from './registry/ui/contract/toolbar'
import type { TooltipProps } from './registry/ui/contract/tooltip'
import { Alert as LaperAlert } from './registry/ui/laper/alert'
import { Autocomplete as LaperAutocomplete } from './registry/ui/laper/autocomplete'
import { Avatar as LaperAvatar } from './registry/ui/laper/avatar'
import { Button as LaperButton, ButtonLink as LaperButtonLink } from './registry/ui/laper/button'
import { Checkbox as LaperCheckbox, CheckboxGroup as LaperCheckboxGroup } from './registry/ui/laper/checkbox'
import { Combobox as LaperCombobox } from './registry/ui/laper/combobox'
import { CopyButton as LaperCopyButton } from './registry/ui/laper/copy-button'
import { CopyField as LaperCopyField } from './registry/ui/laper/copy-field'
import {
  ConfirmDialog as LaperConfirmDialog,
  Dialog as LaperDialog,
  DialogBody as LaperDialogBody,
  DialogFooter as LaperDialogFooter,
  DialogForm as LaperDialogForm,
} from './registry/ui/laper/dialog'
import {
  Drawer as LaperDrawer,
  DrawerBody as LaperDrawerBody,
  DrawerFooter as LaperDrawerFooter,
} from './registry/ui/laper/drawer'
import { Empty as LaperEmpty } from './registry/ui/laper/empty'
import { Field as LaperField } from './registry/ui/laper/field'
import {
  DialogFormFooter as LaperDialogFormFooter,
  PageForm as LaperPageForm,
  PageFormSkeleton as LaperPageFormSkeleton,
} from './registry/ui/laper/form'
import { IconButton as LaperIconButton, IconButtonLink as LaperIconButtonLink } from './registry/ui/laper/icon-button'
import { Input as LaperInput } from './registry/ui/laper/input'
import { Kbd as LaperKbd } from './registry/ui/laper/kbd'
import {
  Menu as LaperMenu,
  MenuItem as LaperMenuItem,
  MenuLink as LaperMenuLink,
  MenuSeparator as LaperMenuSeparator,
} from './registry/ui/laper/menu'
import { Meter as LaperMeter } from './registry/ui/laper/meter'
import { NumberField as LaperNumberField } from './registry/ui/laper/number-field'
import { Page as LaperPage, PageLink as LaperPageLink } from './registry/ui/laper/page'
import { Pagination as LaperPagination } from './registry/ui/laper/pagination'
import { PasswordInput as LaperPasswordInput } from './registry/ui/laper/password-input'
import { Popover as LaperPopover } from './registry/ui/laper/popover'
import { Progress as LaperProgress } from './registry/ui/laper/progress'
import { UiProvider as LaperUiProvider } from './registry/ui/laper/provider'
import { Radio as LaperRadio, RadioGroup as LaperRadioGroup } from './registry/ui/laper/radio'
import {
  Row as LaperRow,
  RowButton as LaperRowButton,
  RowLink as LaperRowLink,
  RowList as LaperRowList,
  RowListSkeleton as LaperRowListSkeleton,
} from './registry/ui/laper/row-list'
import { ScrollArea as LaperScrollArea } from './registry/ui/laper/scroll-area'
import { SearchInput as LaperSearchInput } from './registry/ui/laper/search'
import { Section as LaperSection, SectionEmpty as LaperSectionEmpty } from './registry/ui/laper/section'
import { Segmented as LaperSegmented } from './registry/ui/laper/segmented'
import { Select as LaperSelect } from './registry/ui/laper/select'
import { FieldGroup as LaperFieldGroup, SettingRow as LaperSettingRow } from './registry/ui/laper/setting-row'
import {
  Sheet as LaperSheet,
  SheetBody as LaperSheetBody,
  SheetFooter as LaperSheetFooter,
} from './registry/ui/laper/sheet'
import {
  AppShell as LaperAppShell,
  NavButton as LaperNavButton,
  NavLink as LaperNavLink,
  Sidebar as LaperSidebar,
  SidebarAccount as LaperSidebarAccount,
  SidebarSearch as LaperSidebarSearch,
} from './registry/ui/laper/shell'
import { Skeleton as LaperSkeleton } from './registry/ui/laper/skeleton'
import { Spinner as LaperSpinner } from './registry/ui/laper/spinner'
import { Status as LaperStatus } from './registry/ui/laper/status'
import { Switch as LaperSwitch } from './registry/ui/laper/switch'
import {
  Table as LaperTable,
  TableCell as LaperTableCell,
  TableHead as LaperTableHead,
  TableRow as LaperTableRow,
  TableSkeleton as LaperTableSkeleton,
} from './registry/ui/laper/table'
import {
  Tab as LaperTab,
  TabLink as LaperTabLink,
  Tabs as LaperTabs,
  TabsList as LaperTabsList,
  TabsPanel as LaperTabsPanel,
} from './registry/ui/laper/tabs'
import { Tag as LaperTag } from './registry/ui/laper/tag'
import { Textarea as LaperTextarea } from './registry/ui/laper/textarea'
import { Toolbar as LaperToolbar, ToolbarButton as LaperToolbarButton } from './registry/ui/laper/toolbar'
import { Tooltip as LaperTooltip } from './registry/ui/laper/tooltip'
import { Alert as WrenAlert } from './registry/ui/wren/alert'
import { Autocomplete as WrenAutocomplete } from './registry/ui/wren/autocomplete'
import { Avatar as WrenAvatar } from './registry/ui/wren/avatar'
import { Button as WrenButton, ButtonLink as WrenButtonLink } from './registry/ui/wren/button'
import { Checkbox as WrenCheckbox, CheckboxGroup as WrenCheckboxGroup } from './registry/ui/wren/checkbox'
import { Combobox as WrenCombobox } from './registry/ui/wren/combobox'
import { CopyButton as WrenCopyButton } from './registry/ui/wren/copy-button'
import { CopyField as WrenCopyField } from './registry/ui/wren/copy-field'
import {
  ConfirmDialog as WrenConfirmDialog,
  Dialog as WrenDialog,
  DialogBody as WrenDialogBody,
  DialogFooter as WrenDialogFooter,
  DialogForm as WrenDialogForm,
} from './registry/ui/wren/dialog'
import {
  Drawer as WrenDrawer,
  DrawerBody as WrenDrawerBody,
  DrawerFooter as WrenDrawerFooter,
} from './registry/ui/wren/drawer'
import { Empty as WrenEmpty } from './registry/ui/wren/empty'
import { Field as WrenField } from './registry/ui/wren/field'
import {
  DialogFormFooter as WrenDialogFormFooter,
  PageForm as WrenPageForm,
  PageFormSkeleton as WrenPageFormSkeleton,
} from './registry/ui/wren/form'
import { IconButton as WrenIconButton, IconButtonLink as WrenIconButtonLink } from './registry/ui/wren/icon-button'
import { Input as WrenInput } from './registry/ui/wren/input'
import { Kbd as WrenKbd } from './registry/ui/wren/kbd'
import {
  Menu as WrenMenu,
  MenuItem as WrenMenuItem,
  MenuLink as WrenMenuLink,
  MenuSeparator as WrenMenuSeparator,
} from './registry/ui/wren/menu'
import { Meter as WrenMeter } from './registry/ui/wren/meter'
import { NumberField as WrenNumberField } from './registry/ui/wren/number-field'
import { Page as WrenPage, PageLink as WrenPageLink } from './registry/ui/wren/page'
import { Pagination as WrenPagination } from './registry/ui/wren/pagination'
import { PasswordInput as WrenPasswordInput } from './registry/ui/wren/password-input'
import { Popover as WrenPopover } from './registry/ui/wren/popover'
import { Progress as WrenProgress } from './registry/ui/wren/progress'
import { UiProvider as WrenUiProvider } from './registry/ui/wren/provider'
import { Radio as WrenRadio, RadioGroup as WrenRadioGroup } from './registry/ui/wren/radio'
import {
  Row as WrenRow,
  RowButton as WrenRowButton,
  RowLink as WrenRowLink,
  RowList as WrenRowList,
  RowListSkeleton as WrenRowListSkeleton,
} from './registry/ui/wren/row-list'
import { ScrollArea as WrenScrollArea } from './registry/ui/wren/scroll-area'
import { SearchInput as WrenSearchInput } from './registry/ui/wren/search'
import { Section as WrenSection, SectionEmpty as WrenSectionEmpty } from './registry/ui/wren/section'
import { Segmented as WrenSegmented } from './registry/ui/wren/segmented'
import { Select as WrenSelect } from './registry/ui/wren/select'
import { FieldGroup as WrenFieldGroup, SettingRow as WrenSettingRow } from './registry/ui/wren/setting-row'
import {
  Sheet as WrenSheet,
  SheetBody as WrenSheetBody,
  SheetFooter as WrenSheetFooter,
} from './registry/ui/wren/sheet'
import {
  AppShell as WrenAppShell,
  NavButton as WrenNavButton,
  NavLink as WrenNavLink,
  Sidebar as WrenSidebar,
  SidebarAccount as WrenSidebarAccount,
  SidebarSearch as WrenSidebarSearch,
} from './registry/ui/wren/shell'
import { Skeleton as WrenSkeleton } from './registry/ui/wren/skeleton'
import { Spinner as WrenSpinner } from './registry/ui/wren/spinner'
import { Status as WrenStatus } from './registry/ui/wren/status'
import { Switch as WrenSwitch } from './registry/ui/wren/switch'
import {
  Table as WrenTable,
  TableCell as WrenTableCell,
  TableHead as WrenTableHead,
  TableRow as WrenTableRow,
  TableSkeleton as WrenTableSkeleton,
} from './registry/ui/wren/table'
import {
  Tab as WrenTab,
  TabLink as WrenTabLink,
  Tabs as WrenTabs,
  TabsList as WrenTabsList,
  TabsPanel as WrenTabsPanel,
} from './registry/ui/wren/tabs'
import { Tag as WrenTag } from './registry/ui/wren/tag'
import { Textarea as WrenTextarea } from './registry/ui/wren/textarea'
import { Toolbar as WrenToolbar, ToolbarButton as WrenToolbarButton } from './registry/ui/wren/toolbar'
import { Tooltip as WrenTooltip } from './registry/ui/wren/tooltip'

// Every style, by what it gives for the contract: the table the repository is built from. A
// style is held to it twice: here by its types, and by the tests beside the contract
// (registry/ui/contract/*.test.tsx), which run once for each style listed here (through
// testing/styles.ts). The build refuses a style that is not listed (scripts/registry.ts), and
// the workbench draws its pages with what each gives. It is Magpie's own, never installed.

/** The contract: what each of its components takes. */
interface Contract {
  Alert: AlertProps
  AppShell: AppShellProps
  Autocomplete: AutocompleteProps
  Avatar: AvatarProps
  Button: ButtonProps
  ButtonLink: ButtonLinkProps
  Checkbox: CheckboxProps
  CheckboxGroup: CheckboxGroupProps
  Combobox: ComboboxProps
  ConfirmDialog: ConfirmDialogProps
  CopyButton: CopyButtonProps
  CopyField: CopyFieldProps
  Dialog: DialogProps
  DialogBody: DialogBodyProps
  DialogFooter: DialogFooterProps
  DialogForm: DialogFormProps
  DialogFormFooter: DialogFormFooterProps
  Drawer: DrawerProps
  DrawerBody: DrawerBodyProps
  DrawerFooter: DrawerFooterProps
  Sheet: SheetProps
  SheetBody: SheetBodyProps
  SheetFooter: SheetFooterProps
  Empty: EmptyProps
  Field: FieldProps
  FieldGroup: FieldGroupProps
  IconButton: IconButtonProps
  IconButtonLink: IconButtonLinkProps
  Input: InputProps
  Kbd: KbdProps
  Menu: MenuProps
  MenuItem: MenuItemProps
  MenuLink: MenuLinkProps
  MenuSeparator: MenuSeparatorProps
  Meter: MeterProps
  NavButton: NavButtonProps
  NavLink: NavLinkProps
  NumberField: NumberFieldProps
  Page: PageProps
  PageLink: PageLinkProps
  PageForm: PageFormProps
  PageFormSkeleton: PageFormSkeletonProps
  Pagination: PaginationProps
  PasswordInput: PasswordInputProps
  Popover: PopoverProps
  Progress: ProgressProps
  Radio: RadioProps
  RadioGroup: RadioGroupProps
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
  SettingRow: SettingRowProps
  Sidebar: SidebarProps
  SidebarAccount: SidebarAccountProps
  SidebarSearch: SidebarSearchProps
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
  Textarea: TextareaProps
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
  Pagination: <Size extends number = PageSize>(props: PaginationProps<Size>) => React.ReactNode
  Segmented: <Value extends string>(props: SegmentedProps<Value>) => React.ReactNode
  Select: <Value extends string | null = string>(props: SelectProps<Value>) => React.ReactNode
}

/** What a style gives: a component to each of the contract's, to which all the contract says can be passed. */
export type Style = Generic & {
  [Name in Exclude<keyof Contract, keyof Generic>]: React.ComponentType<Contract[Name]>
}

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

export const STYLES = {
  laper: style({
    Alert: LaperAlert,
    AppShell: LaperAppShell,
    Autocomplete: LaperAutocomplete,
    Avatar: LaperAvatar,
    Button: LaperButton,
    ButtonLink: LaperButtonLink,
    Checkbox: LaperCheckbox,
    CheckboxGroup: LaperCheckboxGroup,
    Combobox: LaperCombobox,
    ConfirmDialog: LaperConfirmDialog,
    CopyButton: LaperCopyButton,
    CopyField: LaperCopyField,
    Dialog: LaperDialog,
    DialogBody: LaperDialogBody,
    DialogFooter: LaperDialogFooter,
    DialogForm: LaperDialogForm,
    DialogFormFooter: LaperDialogFormFooter,
    Drawer: LaperDrawer,
    DrawerBody: LaperDrawerBody,
    DrawerFooter: LaperDrawerFooter,
    Sheet: LaperSheet,
    SheetBody: LaperSheetBody,
    SheetFooter: LaperSheetFooter,
    Empty: LaperEmpty,
    Field: LaperField,
    FieldGroup: LaperFieldGroup,
    IconButton: LaperIconButton,
    IconButtonLink: LaperIconButtonLink,
    Input: LaperInput,
    Kbd: LaperKbd,
    Menu: LaperMenu,
    MenuItem: LaperMenuItem,
    MenuLink: LaperMenuLink,
    MenuSeparator: LaperMenuSeparator,
    Meter: LaperMeter,
    NavButton: LaperNavButton,
    NavLink: LaperNavLink,
    NumberField: LaperNumberField,
    Page: LaperPage,
    PageLink: LaperPageLink,
    PageForm: LaperPageForm,
    PageFormSkeleton: LaperPageFormSkeleton,
    Pagination: LaperPagination,
    PasswordInput: LaperPasswordInput,
    Popover: LaperPopover,
    Progress: LaperProgress,
    Radio: LaperRadio,
    RadioGroup: LaperRadioGroup,
    Row: LaperRow,
    RowButton: LaperRowButton,
    RowLink: LaperRowLink,
    RowList: LaperRowList,
    RowListSkeleton: LaperRowListSkeleton,
    ScrollArea: LaperScrollArea,
    SearchInput: LaperSearchInput,
    Section: LaperSection,
    SectionEmpty: LaperSectionEmpty,
    Segmented: LaperSegmented,
    Select: LaperSelect,
    SettingRow: LaperSettingRow,
    Sidebar: LaperSidebar,
    SidebarAccount: LaperSidebarAccount,
    SidebarSearch: LaperSidebarSearch,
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
    Textarea: LaperTextarea,
    Toolbar: LaperToolbar,
    ToolbarButton: LaperToolbarButton,
    Tooltip: LaperTooltip,
    UiProvider: LaperUiProvider,
  }),
  wren: style({
    Alert: WrenAlert,
    AppShell: WrenAppShell,
    Autocomplete: WrenAutocomplete,
    Avatar: WrenAvatar,
    Button: WrenButton,
    ButtonLink: WrenButtonLink,
    Checkbox: WrenCheckbox,
    CheckboxGroup: WrenCheckboxGroup,
    Combobox: WrenCombobox,
    ConfirmDialog: WrenConfirmDialog,
    CopyButton: WrenCopyButton,
    CopyField: WrenCopyField,
    Dialog: WrenDialog,
    DialogBody: WrenDialogBody,
    DialogFooter: WrenDialogFooter,
    DialogForm: WrenDialogForm,
    DialogFormFooter: WrenDialogFormFooter,
    Drawer: WrenDrawer,
    DrawerBody: WrenDrawerBody,
    DrawerFooter: WrenDrawerFooter,
    Sheet: WrenSheet,
    SheetBody: WrenSheetBody,
    SheetFooter: WrenSheetFooter,
    Empty: WrenEmpty,
    Field: WrenField,
    FieldGroup: WrenFieldGroup,
    IconButton: WrenIconButton,
    IconButtonLink: WrenIconButtonLink,
    Input: WrenInput,
    Kbd: WrenKbd,
    Menu: WrenMenu,
    MenuItem: WrenMenuItem,
    MenuLink: WrenMenuLink,
    MenuSeparator: WrenMenuSeparator,
    Meter: WrenMeter,
    NavButton: WrenNavButton,
    NavLink: WrenNavLink,
    NumberField: WrenNumberField,
    Page: WrenPage,
    PageLink: WrenPageLink,
    PageForm: WrenPageForm,
    PageFormSkeleton: WrenPageFormSkeleton,
    Pagination: WrenPagination,
    PasswordInput: WrenPasswordInput,
    Popover: WrenPopover,
    Progress: WrenProgress,
    Radio: WrenRadio,
    RadioGroup: WrenRadioGroup,
    Row: WrenRow,
    RowButton: WrenRowButton,
    RowLink: WrenRowLink,
    RowList: WrenRowList,
    RowListSkeleton: WrenRowListSkeleton,
    ScrollArea: WrenScrollArea,
    SearchInput: WrenSearchInput,
    Section: WrenSection,
    SectionEmpty: WrenSectionEmpty,
    Segmented: WrenSegmented,
    Select: WrenSelect,
    SettingRow: WrenSettingRow,
    Sidebar: WrenSidebar,
    SidebarAccount: WrenSidebarAccount,
    SidebarSearch: WrenSidebarSearch,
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
    Textarea: WrenTextarea,
    Toolbar: WrenToolbar,
    ToolbarButton: WrenToolbarButton,
    Tooltip: WrenTooltip,
    UiProvider: WrenUiProvider,
  }),
} satisfies Record<string, Style>
