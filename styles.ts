import type { ComponentProps } from 'react'

import type { Contract, Style } from './registry/ui/contract/components'
import { Alert as LaperAlert } from './registry/ui/laper/alert'
import { Autocomplete as LaperAutocomplete } from './registry/ui/laper/autocomplete'
import { Avatar as LaperAvatar } from './registry/ui/laper/avatar'
import { Button as LaperButton, ButtonLink as LaperButtonLink } from './registry/ui/laper/button'
import {
  Card as LaperCard,
  CardGrid as LaperCardGrid,
  CardLink as LaperCardLink,
  CardSkeleton as LaperCardSkeleton,
} from './registry/ui/laper/card'
import { Checkbox as LaperCheckbox, CheckboxGroup as LaperCheckboxGroup } from './registry/ui/laper/checkbox'
import { ColorPicker as LaperColorPicker, Swatch as LaperSwatch } from './registry/ui/laper/color'
import { Combobox as LaperCombobox } from './registry/ui/laper/combobox'
import { CommandPalette as LaperCommandPalette } from './registry/ui/laper/command'
import { ConfirmButton as LaperConfirmButton } from './registry/ui/laper/confirm-button'
import { ContextMenu as LaperContextMenu } from './registry/ui/laper/context-menu'
import { CopyButton as LaperCopyButton } from './registry/ui/laper/copy-button'
import { CopyField as LaperCopyField } from './registry/ui/laper/copy-field'
import { DatePicker as LaperDatePicker } from './registry/ui/laper/date-picker'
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
import { Legend as LaperLegend, LegendItem as LaperLegendItem } from './registry/ui/laper/legend'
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
import { PaginationLinks as LaperPaginationLinks } from './registry/ui/laper/pagination-links'
import {
  PaneItem as LaperPaneItem,
  PaneLink as LaperPaneLink,
  PaneList as LaperPaneList,
} from './registry/ui/laper/pane-list'
import { PasswordInput as LaperPasswordInput } from './registry/ui/laper/password-input'
import { Popover as LaperPopover } from './registry/ui/laper/popover'
import { Progress as LaperProgress } from './registry/ui/laper/progress'
import { UiProvider as LaperUiProvider } from './registry/ui/laper/provider'
import { Radio as LaperRadio, RadioGroup as LaperRadioGroup } from './registry/ui/laper/radio'
import { Readout as LaperReadout } from './registry/ui/laper/readout'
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
import { Separator as LaperSeparator } from './registry/ui/laper/separator'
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
import { PanelEmpty as LaperPanelEmpty, SplitPage as LaperSplitPage } from './registry/ui/laper/split-page'
import { Statistic as LaperStatistic } from './registry/ui/laper/statistic'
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
import { TextLink as LaperTextLink } from './registry/ui/laper/text-link'
import { Textarea as LaperTextarea } from './registry/ui/laper/textarea'
import { Toggle as LaperToggle, ToggleGroup as LaperToggleGroup } from './registry/ui/laper/toggle-group'
import { Toolbar as LaperToolbar, ToolbarButton as LaperToolbarButton } from './registry/ui/laper/toolbar'
import { Tooltip as LaperTooltip } from './registry/ui/laper/tooltip'
import { Alert as WrenAlert } from './registry/ui/wren/alert'
import { Autocomplete as WrenAutocomplete } from './registry/ui/wren/autocomplete'
import { Avatar as WrenAvatar } from './registry/ui/wren/avatar'
import { Button as WrenButton, ButtonLink as WrenButtonLink } from './registry/ui/wren/button'
import {
  Card as WrenCard,
  CardGrid as WrenCardGrid,
  CardLink as WrenCardLink,
  CardSkeleton as WrenCardSkeleton,
} from './registry/ui/wren/card'
import { Checkbox as WrenCheckbox, CheckboxGroup as WrenCheckboxGroup } from './registry/ui/wren/checkbox'
import { ColorPicker as WrenColorPicker, Swatch as WrenSwatch } from './registry/ui/wren/color'
import { Combobox as WrenCombobox } from './registry/ui/wren/combobox'
import { CommandPalette as WrenCommandPalette } from './registry/ui/wren/command'
import { ConfirmButton as WrenConfirmButton } from './registry/ui/wren/confirm-button'
import { ContextMenu as WrenContextMenu } from './registry/ui/wren/context-menu'
import { CopyButton as WrenCopyButton } from './registry/ui/wren/copy-button'
import { CopyField as WrenCopyField } from './registry/ui/wren/copy-field'
import { DatePicker as WrenDatePicker } from './registry/ui/wren/date-picker'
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
import { Legend as WrenLegend, LegendItem as WrenLegendItem } from './registry/ui/wren/legend'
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
import { PaginationLinks as WrenPaginationLinks } from './registry/ui/wren/pagination-links'
import {
  PaneItem as WrenPaneItem,
  PaneLink as WrenPaneLink,
  PaneList as WrenPaneList,
} from './registry/ui/wren/pane-list'
import { PasswordInput as WrenPasswordInput } from './registry/ui/wren/password-input'
import { Popover as WrenPopover } from './registry/ui/wren/popover'
import { Progress as WrenProgress } from './registry/ui/wren/progress'
import { UiProvider as WrenUiProvider } from './registry/ui/wren/provider'
import { Radio as WrenRadio, RadioGroup as WrenRadioGroup } from './registry/ui/wren/radio'
import { Readout as WrenReadout } from './registry/ui/wren/readout'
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
import { Separator as WrenSeparator } from './registry/ui/wren/separator'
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
import { PanelEmpty as WrenPanelEmpty, SplitPage as WrenSplitPage } from './registry/ui/wren/split-page'
import { Statistic as WrenStatistic } from './registry/ui/wren/statistic'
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
import { TextLink as WrenTextLink } from './registry/ui/wren/text-link'
import { Textarea as WrenTextarea } from './registry/ui/wren/textarea'
import { Toggle as WrenToggle, ToggleGroup as WrenToggleGroup } from './registry/ui/wren/toggle-group'
import { Toolbar as WrenToolbar, ToolbarButton as WrenToolbarButton } from './registry/ui/wren/toolbar'
import { Tooltip as WrenTooltip } from './registry/ui/wren/tooltip'

// Every style, by what it gives for the contract: the table the repository is built from. A
// style is held to it twice: here by its types, and by the tests beside the contract
// (registry/ui/contract/*.test.tsx), which run once for each style listed here (through
// testing/styles.ts). The build refuses a style that is not listed (scripts/registry.ts), and
// the workbench draws its pages with what each gives. It is Magpie's own, never installed.

/**
 * That a component can be passed the contract's props does not say it takes them: one that
 * took none would be passed them all the same. So each must also name every prop the contract
 * names, and a style is given here as its components, which fit only if none of them leaves
 * one out. What a style takes beyond the contract is its own.
 */
type Conforming<Given extends Style> = {
  [Name in keyof Contract]: Exclude<keyof Contract[Name], keyof ComponentProps<Given[Name]>> extends never
    ? Given[Name]
    : { leavesOut: Exclude<keyof Contract[Name], keyof ComponentProps<Given[Name]>> }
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
    Card: LaperCard,
    CardGrid: LaperCardGrid,
    CardLink: LaperCardLink,
    CardSkeleton: LaperCardSkeleton,
    Checkbox: LaperCheckbox,
    CheckboxGroup: LaperCheckboxGroup,
    ColorPicker: LaperColorPicker,
    Combobox: LaperCombobox,
    CommandPalette: LaperCommandPalette,
    ConfirmButton: LaperConfirmButton,
    ConfirmDialog: LaperConfirmDialog,
    ContextMenu: LaperContextMenu,
    CopyButton: LaperCopyButton,
    CopyField: LaperCopyField,
    DatePicker: LaperDatePicker,
    Dialog: LaperDialog,
    DialogBody: LaperDialogBody,
    DialogFooter: LaperDialogFooter,
    DialogForm: LaperDialogForm,
    DialogFormFooter: LaperDialogFormFooter,
    Drawer: LaperDrawer,
    DrawerBody: LaperDrawerBody,
    DrawerFooter: LaperDrawerFooter,
    Empty: LaperEmpty,
    Field: LaperField,
    FieldGroup: LaperFieldGroup,
    IconButton: LaperIconButton,
    IconButtonLink: LaperIconButtonLink,
    Input: LaperInput,
    Kbd: LaperKbd,
    Legend: LaperLegend,
    LegendItem: LaperLegendItem,
    Menu: LaperMenu,
    MenuItem: LaperMenuItem,
    MenuLink: LaperMenuLink,
    MenuSeparator: LaperMenuSeparator,
    Meter: LaperMeter,
    NavButton: LaperNavButton,
    NavLink: LaperNavLink,
    NumberField: LaperNumberField,
    Page: LaperPage,
    PageForm: LaperPageForm,
    PageFormSkeleton: LaperPageFormSkeleton,
    PageLink: LaperPageLink,
    Pagination: LaperPagination,
    PaginationLinks: LaperPaginationLinks,
    PaneItem: LaperPaneItem,
    PaneLink: LaperPaneLink,
    PaneList: LaperPaneList,
    PanelEmpty: LaperPanelEmpty,
    PasswordInput: LaperPasswordInput,
    Popover: LaperPopover,
    Progress: LaperProgress,
    Radio: LaperRadio,
    RadioGroup: LaperRadioGroup,
    Readout: LaperReadout,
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
    Separator: LaperSeparator,
    SettingRow: LaperSettingRow,
    Sheet: LaperSheet,
    SheetBody: LaperSheetBody,
    SheetFooter: LaperSheetFooter,
    Sidebar: LaperSidebar,
    SidebarAccount: LaperSidebarAccount,
    SidebarSearch: LaperSidebarSearch,
    Skeleton: LaperSkeleton,
    Spinner: LaperSpinner,
    SplitPage: LaperSplitPage,
    Statistic: LaperStatistic,
    Status: LaperStatus,
    Swatch: LaperSwatch,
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
    TextLink: LaperTextLink,
    Textarea: LaperTextarea,
    Toggle: LaperToggle,
    ToggleGroup: LaperToggleGroup,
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
    Card: WrenCard,
    CardGrid: WrenCardGrid,
    CardLink: WrenCardLink,
    CardSkeleton: WrenCardSkeleton,
    Checkbox: WrenCheckbox,
    CheckboxGroup: WrenCheckboxGroup,
    ColorPicker: WrenColorPicker,
    Combobox: WrenCombobox,
    CommandPalette: WrenCommandPalette,
    ConfirmButton: WrenConfirmButton,
    ConfirmDialog: WrenConfirmDialog,
    ContextMenu: WrenContextMenu,
    CopyButton: WrenCopyButton,
    CopyField: WrenCopyField,
    DatePicker: WrenDatePicker,
    Dialog: WrenDialog,
    DialogBody: WrenDialogBody,
    DialogFooter: WrenDialogFooter,
    DialogForm: WrenDialogForm,
    DialogFormFooter: WrenDialogFormFooter,
    Drawer: WrenDrawer,
    DrawerBody: WrenDrawerBody,
    DrawerFooter: WrenDrawerFooter,
    Empty: WrenEmpty,
    Field: WrenField,
    FieldGroup: WrenFieldGroup,
    IconButton: WrenIconButton,
    IconButtonLink: WrenIconButtonLink,
    Input: WrenInput,
    Kbd: WrenKbd,
    Legend: WrenLegend,
    LegendItem: WrenLegendItem,
    Menu: WrenMenu,
    MenuItem: WrenMenuItem,
    MenuLink: WrenMenuLink,
    MenuSeparator: WrenMenuSeparator,
    Meter: WrenMeter,
    NavButton: WrenNavButton,
    NavLink: WrenNavLink,
    NumberField: WrenNumberField,
    Page: WrenPage,
    PageForm: WrenPageForm,
    PageFormSkeleton: WrenPageFormSkeleton,
    PageLink: WrenPageLink,
    Pagination: WrenPagination,
    PaginationLinks: WrenPaginationLinks,
    PaneItem: WrenPaneItem,
    PaneLink: WrenPaneLink,
    PaneList: WrenPaneList,
    PanelEmpty: WrenPanelEmpty,
    PasswordInput: WrenPasswordInput,
    Popover: WrenPopover,
    Progress: WrenProgress,
    Radio: WrenRadio,
    RadioGroup: WrenRadioGroup,
    Readout: WrenReadout,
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
    Separator: WrenSeparator,
    SettingRow: WrenSettingRow,
    Sheet: WrenSheet,
    SheetBody: WrenSheetBody,
    SheetFooter: WrenSheetFooter,
    Sidebar: WrenSidebar,
    SidebarAccount: WrenSidebarAccount,
    SidebarSearch: WrenSidebarSearch,
    Skeleton: WrenSkeleton,
    Spinner: WrenSpinner,
    SplitPage: WrenSplitPage,
    Statistic: WrenStatistic,
    Status: WrenStatus,
    Swatch: WrenSwatch,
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
    TextLink: WrenTextLink,
    Textarea: WrenTextarea,
    Toggle: WrenToggle,
    ToggleGroup: WrenToggleGroup,
    Toolbar: WrenToolbar,
    ToolbarButton: WrenToolbarButton,
    Tooltip: WrenTooltip,
    UiProvider: WrenUiProvider,
  }),
}
